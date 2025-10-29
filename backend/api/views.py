from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Sum, Avg, Q, Count
from django.utils import timezone
from datetime import datetime, timedelta
from django_filters.rest_framework import DjangoFilterBackend
import openpyxl
from django.http import HttpResponse
import csv

from .models import (
    User, Student, Teacher, Course, Schedule, AcademicRecord,
    Enrollment, Payment, Diploma, Notification, CourseEnrollment
)
from .serializers import (
    UserSerializer, StudentSerializer, TeacherSerializer, CourseSerializer,
    ScheduleSerializer, CourseEnrollmentSerializer, AcademicRecordSerializer, EnrollmentSerializer, PaymentSerializer,
    DiplomaSerializer, NotificationSerializer, DashboardStatsSerializer,
    LoginSerializer, RegisterSerializer, DiplomaEligibleStudentsSerializer
)
from .permissions import (
    IsAdmin, IsAdminOrTeacher, IsAdminOrCompta, IsAdminOrReadOnly,
    IsOwnerOrAdmin
)


# Vues d'Authentification
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Endpoint de connexion."""
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        role = serializer.validated_data.get('role')
        
        user = authenticate(email=email, password=password)
        
        if user:
            # Vérifier le rôle si fourni
            if role and user.role != role:
                return Response(
                    {'error': 'Le rôle ne correspond pas à ce compte.'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            })
        
        return Response(
            {'error': 'Email ou mot de passe incorrect.'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    """Endpoint d'inscription."""
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Endpoint de déconnexion."""
    try:
        refresh_token = request.data.get('refresh')
        token = RefreshToken(refresh_token)
        token.blacklist()
        return Response({'message': 'Déconnexion réussie.'}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    """Endpoint pour obtenir l'utilisateur actuel."""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


# ViewSets
class UserViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle User."""
    
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['role', 'is_active']
    search_fields = ['email', 'nom', 'prenom']
    ordering_fields = ['date_joined', 'nom', 'prenom']
    
    def create(self, request, *args, **kwargs):
        """Override create pour capturer et retourner le mot de passe généré."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Récupérer le mot de passe généré depuis l'instance
        password = getattr(user, '_generated_password', None)
        
        # Préparer la réponse avec le mot de passe
        response_data = serializer.data
        if password:
            response_data['generated_password'] = password
        
        headers = self.get_success_headers(serializer.data)
        return Response(response_data, status=status.HTTP_201_CREATED, headers=headers)


class StudentViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Student."""
    
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['filiere', 'niveau', 'statut_inscription']
    search_fields = ['matricule', 'nom', 'prenom', 'email']
    ordering_fields = ['created_at', 'nom', 'moyenne_generale']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve']:
            # Liste et détails : tous les authentifiés (mais les étudiants ne verront que leur propre profil via get_queryset)
            return [IsAuthenticated()]
        else:
            # Création, modification, suppression : admin uniquement
            return [IsAuthenticated(), IsAdmin()]
    
    def get_queryset(self):
        """Filtrer le queryset selon les permissions."""
        queryset = super().get_queryset()
        
        # Vérifier que l'utilisateur est authentifié et a un rôle
        if not hasattr(self.request, 'user') or not self.request.user or not self.request.user.is_authenticated:
            return queryset.none()
        
        # Si l'utilisateur est un étudiant, ne retourner que son propre profil
        if self.request.user.role == 'etudiant':
            # Trouver le profil étudiant lié à cet utilisateur
            try:
                # D'abord par relation user
                student = queryset.filter(user=self.request.user).first()
                if student:
                    return queryset.filter(id=student.id)
                # Si pas de profil trouvé par user, essayer par email
                if self.request.user.email:
                    student = queryset.filter(email=self.request.user.email).first()
                    if student:
                        return queryset.filter(id=student.id)
                # Aucun profil trouvé, retourner queryset vide (liste vide au lieu d'erreur)
                return queryset.none()
            except Exception as e:
                import traceback
                print(f"⚠️ Erreur lors de la recherche du profil étudiant: {e}")
                traceback.print_exc()
                return queryset.none()
        
        # Pour les admins et enseignants, retourner tous les étudiants
        return queryset
    
    def create(self, request, *args, **kwargs):
        """Override create pour capturer et retourner le mot de passe généré."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student = serializer.save()
        
        # Récupérer le mot de passe généré depuis l'instance
        password = getattr(student, '_generated_password', None)
        
        # Préparer la réponse avec le mot de passe
        response_data = serializer.data
        if password:
            response_data['generated_password'] = password
        
        headers = self.get_success_headers(serializer.data)
        return Response(response_data, status=status.HTTP_201_CREATED, headers=headers)
    
    @action(detail=False, methods=['get'])
    def export_csv(self, request):
        """Exporter les étudiants en CSV."""
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="etudiants.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['Matricule', 'Nom', 'Prénom', 'Email', 'Filière', 'Niveau', 'Moyenne', 'Statut'])
        
        for student in self.get_queryset():
            writer.writerow([
                student.matricule,
                student.nom,
                student.prenom,
                student.email,
                student.filiere,
                student.niveau,
                student.moyenne_generale or 'N/A',
                student.statut_inscription
            ])
        
        return response
    
    @action(detail=False, methods=['get'])
    def export_excel(self, request):
        """Exporter les étudiants en Excel."""
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Étudiants"
        
        # En-têtes
        headers = ['Matricule', 'Nom', 'Prénom', 'Email', 'Filière', 'Niveau', 'Moyenne', 'Statut']
        ws.append(headers)
        
        # Données
        for student in self.get_queryset():
            ws.append([
                student.matricule,
                student.nom,
                student.prenom,
                student.email,
                student.filiere,
                student.niveau,
                float(student.moyenne_generale) if student.moyenne_generale else 0,
                student.statut_inscription
            ])
        
        response = HttpResponse(
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="etudiants.xlsx"'
        wb.save(response)
        
        return response
    
    @action(detail=True, methods=['get'])
    def academic_records(self, request, pk=None):
        """Obtenir les relevés académiques d'un étudiant."""
        student = self.get_object()
        records = AcademicRecord.objects.filter(student=student)
        serializer = AcademicRecordSerializer(records, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def payments(self, request, pk=None):
        """Obtenir les paiements d'un étudiant."""
        student = self.get_object()
        payments = Payment.objects.filter(student=student)
        serializer = PaymentSerializer(payments, many=True)
        return Response(serializer.data)


class TeacherViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Teacher."""
    
    queryset = Teacher.objects.all()
    serializer_class = TeacherSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['specialite']
    search_fields = ['nom', 'prenom', 'email', 'specialite']
    ordering_fields = ['date_embauche', 'nom']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve', 'courses']:
            # Liste et détails : tous les authentifiés
            permission_classes = [IsAuthenticated()]
        elif self.action in ['update', 'partial_update']:
            # Modification : admin OU enseignant qui modifie ses propres données
            permission_classes = [IsAuthenticated()]
        elif self.action in ['destroy', 'reset_password']:
            # Suppression et réinitialisation mot de passe : admin uniquement
            permission_classes = [IsAuthenticated(), IsAdmin()]
        else:
            # Création : admin uniquement
            permission_classes = [IsAuthenticated(), IsAdmin()]
        
        # Les permissions sont déjà instanciées ci-dessus, pas besoin de les appeler
        return permission_classes
    
    def check_object_permissions(self, request, obj):
        """Vérifier les permissions sur l'objet."""
        # Pour la modification, vérifier si admin ou owner
        if self.action in ['update', 'partial_update']:
            if request.user.role != 'admin':
                # Vérifier si c'est le propriétaire
                if hasattr(obj, 'user') and obj.user:
                    if obj.user != request.user:
                        from rest_framework.exceptions import PermissionDenied
                        raise PermissionDenied("Vous ne pouvez modifier que vos propres données.")
                elif hasattr(obj, 'email'):
                    if obj.email != request.user.email:
                        from rest_framework.exceptions import PermissionDenied
                        raise PermissionDenied("Vous ne pouvez modifier que vos propres données.")
        
        super().check_object_permissions(request, obj)
    
    def update(self, request, *args, **kwargs):
        """Override update pour capturer et retourner le mot de passe si changé."""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        
        # Debug: afficher les données reçues
        print(f"\n🔍 UPDATE TEACHER - Données reçues: {request.data}")
        print(f"🔍 Instance actuelle: {instance.nom} {instance.prenom} ({instance.email})")
        
        # Retirer le champ 'user' des données si présent (il est en read_only)
        data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        data.pop('user', None)
        data.pop('user_email', None)
        data.pop('course_count', None)
        data.pop('metiers_list', None)
        
        serializer = self.get_serializer(instance, data=data, partial=partial)
        
        if not serializer.is_valid():
            print(f"❌ Erreurs de validation: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        teacher = serializer.save()
        
        # Récupérer le mot de passe mis à jour depuis l'instance
        password = getattr(teacher, '_generated_password', None)
        
        # Préparer la réponse avec le mot de passe si changé
        response_data = serializer.data
        if password:
            response_data['generated_password'] = password
        
        print(f"✅ Update réussi - Mot de passe changé: {password is not None}\n")
        return Response(response_data)
    
    def create(self, request, *args, **kwargs):
        """Override create pour capturer et retourner le mot de passe généré."""
        # Debug: afficher les données reçues
        print(f"\n🔍 CREATE TEACHER - Données reçues: {request.data}")
        
        # Retirer les champs read_only des données si présents
        data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        data.pop('user', None)
        data.pop('user_email', None)
        data.pop('course_count', None)
        data.pop('metiers_list', None)
        
        serializer = self.get_serializer(data=data)
        
        if not serializer.is_valid():
            print(f"❌ Erreurs de validation: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        teacher = serializer.save()
        
        # Récupérer le mot de passe généré depuis l'instance
        password = getattr(teacher, '_generated_password', None)
        
        # Préparer la réponse avec le mot de passe
        response_data = serializer.data
        if password:
            response_data['generated_password'] = password
        
        print(f"✅ Create réussi - Mot de passe généré: {password}\n")
        headers = self.get_success_headers(serializer.data)
        return Response(response_data, status=status.HTTP_201_CREATED, headers=headers)
    
    @action(detail=True, methods=['post'])
    def reset_password(self, request, pk=None):
        """Réinitialiser le mot de passe d'un enseignant."""
        teacher = self.get_object()
        import secrets
        import string
        
        # Générer un nouveau mot de passe
        alphabet = string.ascii_letters + string.digits
        new_password = ''.join(secrets.choice(alphabet) for i in range(8))
        # Ajouter au moins un chiffre et une majuscule
        if not any(c.isdigit() for c in new_password):
            new_password = new_password[:-1] + secrets.choice(string.digits)
        if not any(c.isupper() for c in new_password):
            new_password = new_password[:-1] + secrets.choice(string.ascii_uppercase)
        
        # Mettre à jour le mot de passe du User associé
        if teacher.user:
            teacher.user.set_password(new_password)
            teacher.user.save()
        else:
            return Response(
                {'error': 'Aucun compte utilisateur associé à cet enseignant.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response({
            'message': 'Mot de passe réinitialisé avec succès.',
            'teacher': TeacherSerializer(teacher).data,
            'new_password': new_password
        })
    
    @action(detail=True, methods=['get'])
    def courses(self, request, pk=None):
        """Obtenir les cours d'un enseignant."""
        teacher = self.get_object()
        courses = Course.objects.filter(enseignant=teacher)
        serializer = CourseSerializer(courses, many=True)
        return Response(serializer.data)


class CourseViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Course."""
    
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['filiere', 'semestre', 'enseignant']
    search_fields = ['code', 'titre', 'description']
    ordering_fields = ['code', 'titre', 'semestre']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve']:
            # Liste et détails : tous les authentifiés (mais les étudiants ne verront que les cours auxquels ils sont inscrits via get_queryset)
            return [IsAuthenticated()]
        else:
            # Création, modification, suppression : admin uniquement
            return [IsAuthenticated(), IsAdmin()]
    
    def get_queryset(self):
        """Filtrer le queryset selon les permissions."""
        queryset = super().get_queryset()
        
        # Vérifier que l'utilisateur est authentifié
        if not hasattr(self.request, 'user') or not self.request.user or not self.request.user.is_authenticated:
            return queryset.none()
        
        # Si l'utilisateur est un étudiant, ne retourner que les cours auxquels il est inscrit
        if self.request.user.role == 'etudiant':
            try:
                # Trouver le profil étudiant lié à cet utilisateur
                student = Student.objects.filter(user=self.request.user).first()
                if not student:
                    # Si pas de profil trouvé par user, essayer par email
                    student = Student.objects.filter(email=self.request.user.email).first()
                
                if student:
                    # Trouver les cours auxquels l'étudiant est inscrit via CourseEnrollment
                    enrollments = CourseEnrollment.objects.filter(student=student)
                    course_ids = enrollments.values_list('course_id', flat=True).distinct()
                    return queryset.filter(id__in=course_ids)
                # Aucun profil trouvé, retourner queryset vide
                return queryset.none()
            except Exception as e:
                import traceback
                print(f"⚠️ Erreur lors de la recherche des cours étudiant: {e}")
                traceback.print_exc()
                return queryset.none()
        
        # Pour les admins et enseignants, retourner tous les cours
        return queryset
    
    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        """Obtenir les étudiants inscrits à ce cours."""
        course = self.get_object()
        records = AcademicRecord.objects.filter(course=course)
        student_ids = records.values_list('student_id', flat=True).distinct()
        students = Student.objects.filter(id__in=student_ids)
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)


class CourseEnrollmentViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle CourseEnrollment (Inscription aux cours)."""
    
    queryset = CourseEnrollment.objects.all()
    serializer_class = CourseEnrollmentSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['student', 'course', 'annee_academique']
    search_fields = ['student__matricule', 'student__nom', 'course__code', 'course__titre']
    ordering_fields = ['date_inscription', 'created_at']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve']:
            # Lecture : tous les authentifiés
            return [IsAuthenticated()]
        elif self.action in ['create', 'destroy']:
            # Création/suppression : admin et enseignants (pour leurs cours)
            return [IsAuthenticated(), IsAdminOrTeacher()]
        else:
            # Modification : admin uniquement
            return [IsAuthenticated(), IsAdmin()]


class ScheduleViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Schedule (Emploi du Temps)."""
    
    queryset = Schedule.objects.all()
    serializer_class = ScheduleSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['course', 'jour_semaine', 'salle']
    search_fields = ['course__code', 'course__titre', 'salle']
    ordering_fields = ['jour_semaine', 'heure_debut']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve']:
            # Lecture : tous les authentifiés
            return [IsAuthenticated()]
        else:
            # Création, modification, suppression : admin uniquement
            return [IsAuthenticated(), IsAdmin()]
    
    @action(detail=False, methods=['get'])
    def my_schedule(self, request):
        """Obtenir l'emploi du temps de l'utilisateur connecté."""
        if request.user.role == 'enseignant':
            # Emploi du temps de l'enseignant
            teacher = Teacher.objects.filter(email=request.user.email).first()
            if teacher:
                courses = Course.objects.filter(enseignant=teacher)
                schedules = Schedule.objects.filter(course__in=courses)
                serializer = self.get_serializer(schedules, many=True)
                return Response(serializer.data)
        elif request.user.role == 'etudiant':
            # Emploi du temps de l'étudiant basé sur CourseEnrollment
            student = Student.objects.filter(email=request.user.email).first()
            if student:
                # Cours auxquels l'étudiant est inscrit
                enrollments = CourseEnrollment.objects.filter(student=student)
                course_ids = enrollments.values_list('course_id', flat=True).distinct()
                schedules = Schedule.objects.filter(course_id__in=course_ids)
                serializer = self.get_serializer(schedules, many=True)
                return Response(serializer.data)
        
        return Response([])


class AcademicRecordViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle AcademicRecord."""
    
    queryset = AcademicRecord.objects.all()
    serializer_class = AcademicRecordSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['student', 'course', 'annee_academique', 'semestre', 'statut_validation']
    search_fields = ['student__matricule', 'student__nom', 'course__code', 'course__titre']
    ordering_fields = ['created_at', 'note']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve']:
            # Liste et détails : tous les authentifiés (mais les étudiants ne verront que leurs propres notes via get_queryset)
            return [IsAuthenticated()]
        else:
            # Création, modification, suppression : admin et enseignants uniquement
            return [IsAuthenticated(), IsAdminOrTeacher()]
    
    def get_queryset(self):
        """Filtrer le queryset selon les permissions."""
        queryset = super().get_queryset()
        
        # Vérifier que l'utilisateur est authentifié
        if not hasattr(self.request, 'user') or not self.request.user or not self.request.user.is_authenticated:
            return queryset.none()
        
        # Si l'utilisateur est un étudiant, ne retourner que ses propres notes
        if self.request.user.role == 'etudiant':
            try:
                # Trouver le profil étudiant lié à cet utilisateur
                student = Student.objects.filter(user=self.request.user).first()
                if not student:
                    # Si pas de profil trouvé par user, essayer par email
                    student = Student.objects.filter(email=self.request.user.email).first()
                
                if student:
                    return queryset.filter(student=student)
                # Aucun profil trouvé, retourner queryset vide
                return queryset.none()
            except Exception as e:
                import traceback
                print(f"⚠️ Erreur lors de la recherche des notes étudiant: {e}")
                traceback.print_exc()
                return queryset.none()
        
        # Pour les admins et enseignants, retourner tous les enregistrements académiques
        return queryset
    
    def create(self, request, *args, **kwargs):
        """Créer une note académique avec logs de débogage."""
        print("\n" + "="*80)
        print("📝 CRÉATION NOTE ACADÉMIQUE")
        print("="*80)
        print(f"🔹 Utilisateur: {request.user.email} ({request.user.role})")
        print(f"🔹 Données reçues: {request.data}")
        print(f"🔹 Type de données: {type(request.data)}")
        
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print(f"❌ ERREURS DE VALIDATION:")
            for field, errors in serializer.errors.items():
                print(f"   - {field}: {errors}")
            print("="*80 + "\n")
        else:
            print("✅ Validation OK")
            print(f"✅ Données validées: {serializer.validated_data}")
            print("="*80 + "\n")
        
        return super().create(request, *args, **kwargs)


class EnrollmentViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Enrollment."""
    
    queryset = Enrollment.objects.all()
    serializer_class = EnrollmentSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['student', 'annee_academique', 'statut_paiement']
    search_fields = ['student__matricule', 'student__nom']
    ordering_fields = ['date_inscription', 'created_at']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve']:
            # Liste et détails : tous les authentifiés
            return [IsAuthenticated()]
        else:
            # Création, modification, suppression : admin uniquement
            return [IsAuthenticated(), IsAdmin()]


class PaymentViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Payment."""
    
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['student', 'enrollment', 'statut', 'mode_paiement']
    search_fields = ['reference', 'student__matricule', 'student__nom']
    ordering_fields = ['date_paiement', 'created_at', 'montant']
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve']:
            # Lecture : tous les authentifiés peuvent voir
            return [IsAuthenticated()]
        else:
            # Création, modification, suppression : admin et compta uniquement
            return [IsAuthenticated(), IsAdminOrCompta()]


class DiplomaViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Diploma."""
    
    queryset = Diploma.objects.all()
    serializer_class = DiplomaSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['filiere']
    search_fields = ['code', 'name']
    ordering_fields = ['code', 'name']
    
    def create(self, request, *args, **kwargs):
        """Créer un diplôme avec logs de débogage."""
        print("\n" + "="*80)
        print("📋 CRÉATION DIPLÔME")
        print("="*80)
        print(f"🔹 Données reçues: {request.data}")
        print(f"🔹 Type: {type(request.data)}")
        
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print(f"❌ ERREURS DE VALIDATION:")
            for field, errors in serializer.errors.items():
                print(f"   - {field}: {errors}")
            print("="*80 + "\n")
        else:
            print("✅ Validation OK")
            print("="*80 + "\n")
        
        return super().create(request, *args, **kwargs)
    
    def get_permissions(self):
        """Permissions dynamiques selon l'action."""
        if self.action in ['list', 'retrieve', 'eligible_students', 'generate_certificate']:
            # Liste et détails : tous les authentifiés (mais les étudiants ne verront que leurs diplômes éligibles via get_queryset)
            # Actions spéciales (eligible_students, generate_certificate) : admin et enseignants uniquement
            if self.action in ['eligible_students', 'generate_certificate']:
                return [IsAuthenticated(), IsAdminOrTeacher()]
            return [IsAuthenticated()]
        else:
            # Création, modification, suppression : admin uniquement
            return [IsAuthenticated(), IsAdmin()]
    
    def get_queryset(self):
        """Filtrer le queryset selon les permissions."""
        queryset = super().get_queryset()
        
        # Vérifier que l'utilisateur est authentifié
        if not hasattr(self.request, 'user') or not self.request.user or not self.request.user.is_authenticated:
            return queryset.none()
        
        # Si l'utilisateur est un étudiant, ne retourner que les diplômes pour lesquels il est éligible
        if self.request.user.role == 'etudiant':
            try:
                # Trouver le profil étudiant lié à cet utilisateur
                student = Student.objects.filter(user=self.request.user).first()
                if not student:
                    # Si pas de profil trouvé par user, essayer par email
                    student = Student.objects.filter(email=self.request.user.email).first()
                
                if student:
                    # Retourner les diplômes pour lesquels l'étudiant est éligible
                    eligible_diplomas = []
                    for diploma in queryset:
                        if student in diploma.get_eligible_students():
                            eligible_diplomas.append(diploma.id)
                    return queryset.filter(id__in=eligible_diplomas)
                # Aucun profil trouvé, retourner queryset vide
                return queryset.none()
            except Exception as e:
                import traceback
                print(f"⚠️ Erreur lors de la recherche des diplômes étudiant: {e}")
                traceback.print_exc()
                return queryset.none()
        
        # Pour les admins et enseignants, retourner tous les diplômes
        return queryset
    
    @action(detail=True, methods=['get'])
    def eligible_students(self, request, pk=None):
        """Obtenir les étudiants éligibles pour un diplôme."""
        diploma = self.get_object()
        eligible_students = diploma.get_eligible_students()
        serializer = StudentSerializer(eligible_students, many=True)
        return Response({
            'diploma': DiplomaSerializer(diploma).data,
            'students': serializer.data,
            'count': len(eligible_students)
        })
    
    @action(detail=True, methods=['post'])
    def generate_certificate(self, request, pk=None):
        """Générer le certificat de diplôme pour un étudiant."""
        diploma = self.get_object()
        student_id = request.data.get('student_id')
        
        if not student_id:
            return Response(
                {'error': 'student_id est requis.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            student = Student.objects.get(id=student_id)
            eligible_students = diploma.get_eligible_students()
            
            if student not in eligible_students:
                return Response(
                    {'error': 'L\'étudiant n\'est pas éligible pour ce diplôme.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # TODO: Implémenter la logique de génération PDF ici
            # Pour l'instant, retourner juste un succès
            
            return Response({
                'message': 'Certificat généré avec succès.',
                'student': StudentSerializer(student).data,
                'diploma': DiplomaSerializer(diploma).data
            })
        
        except Student.DoesNotExist:
            return Response(
                {'error': 'Étudiant introuvable.'},
                status=status.HTTP_404_NOT_FOUND
            )


class NotificationViewSet(viewsets.ModelViewSet):
    """ViewSet pour le modèle Notification."""
    
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['type', 'is_read', 'priority']
    search_fields = ['titre', 'message']
    ordering_fields = ['delivered_at', 'priority']
    
    def get_queryset(self):
        """Filtrer les notifications par utilisateur."""
        user = self.request.user
        if user.role == 'admin':
            return Notification.objects.all()
        return Notification.objects.filter(user=user)
    
    @action(detail=True, methods=['patch'])
    def mark_read(self, request, pk=None):
        """Marquer la notification comme lue."""
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        serializer = self.get_serializer(notification)
        return Response(serializer.data)
    
    @action(detail=False, methods=['patch'])
    def mark_all_read(self, request):
        """Marquer toutes les notifications comme lues pour l'utilisateur actuel."""
        self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({'message': 'Toutes les notifications ont été marquées comme lues.'})


# Vues du Tableau de Bord
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Obtenir les statistiques du tableau de bord selon le rôle de l'utilisateur."""
    user = request.user
    
    if user.role == 'admin':
        return admin_dashboard_stats(request)
    elif user.role == 'enseignant':
        return teacher_dashboard_stats(request)
    elif user.role == 'etudiant':
        return student_dashboard_stats(request)
    elif user.role == 'compta':
        return compta_dashboard_stats(request)
    
    return Response({'error': 'Rôle non reconnu.'}, status=status.HTTP_400_BAD_REQUEST)


def admin_dashboard_stats(request):
    """Obtenir les statistiques du tableau de bord administrateur."""
    total_students = Student.objects.count()
    total_enrollments = Enrollment.objects.count()
    
    # Total des paiements
    total_payments = Payment.objects.filter(statut='confirmé').aggregate(
        Sum('montant')
    )['montant__sum'] or 0
    
    # Paiements en attente
    pending_payments = Enrollment.objects.exclude(statut_paiement='payé').count()
    
    # Moyenne générale
    average_grade = Student.objects.aggregate(
        Avg('moyenne_generale')
    )['moyenne_generale__avg'] or 0
    
    # Étudiants par filière
    students_per_filiere = {}
    for choice in Student.FILIERE_CHOICES:
        code = choice[0]
        count = Student.objects.filter(filiere=code).count()
        students_per_filiere[code] = count
    
    # Revenu mensuel (mois actuel)
    current_month = timezone.now().month
    current_year = timezone.now().year
    monthly_revenue = Payment.objects.filter(
        statut='confirmé',
        date_paiement__month=current_month,
        date_paiement__year=current_year
    ).aggregate(Sum('montant'))['montant__sum'] or 0
    
    # Taux de réussite (étudiants avec moyenne >= 14)
    if total_students > 0:
        success_count = Student.objects.filter(moyenne_generale__gte=14).count()
        success_rate = (success_count / total_students) * 100
    else:
        success_rate = 0
    
    stats = {
        'total_students': total_students,
        'total_enrollments': total_enrollments,
        'total_payments': total_payments,
        'pending_payments': pending_payments,
        'average_grade': round(average_grade, 2),
        'students_per_filiere': students_per_filiere,
        'monthly_revenue': monthly_revenue,
        'success_rate': round(success_rate, 2)
    }
    
    serializer = DashboardStatsSerializer(stats)
    return Response(serializer.data)


def teacher_dashboard_stats(request):
    """Obtenir les statistiques du tableau de bord enseignant."""
    try:
        teacher = Teacher.objects.get(user=request.user)
    except Teacher.DoesNotExist:
        return Response({'error': 'Profil enseignant introuvable.'}, status=status.HTTP_404_NOT_FOUND)
    
    my_courses = Course.objects.filter(enseignant=teacher)
    # Compter les étudiants inscrits aux cours de l'enseignant via CourseEnrollment
    my_students_ids = CourseEnrollment.objects.filter(
        course__in=my_courses
    ).values_list('student_id', flat=True).distinct()
    my_students_count = my_students_ids.count()
    
    # Notes à saisir (étudiants sans notes pour les cours de l'enseignant)
    grades_to_enter = 0  # Simplifié pour l'instant
    
    stats = {
        'my_courses_count': my_courses.count(),
        'my_students_count': my_students_count,
        'grades_to_enter': grades_to_enter,
        'upcoming_exams': 2  # Placeholder
    }
    
    return Response(stats)


def student_dashboard_stats(request):
    """Obtenir les statistiques du tableau de bord étudiant."""
    try:
        student = Student.objects.get(user=request.user)
    except Student.DoesNotExist:
        return Response({'error': 'Profil étudiant introuvable.'}, status=status.HTTP_404_NOT_FOUND)
    
    my_records = AcademicRecord.objects.filter(student=student)
    validated_modules = my_records.filter(statut_validation='validé').count()
    
    my_enrollment = Enrollment.objects.filter(student=student).order_by('-date_inscription').first()
    
    stats = {
        'average_grade': float(student.moyenne_generale) if student.moyenne_generale else 0,
        'validated_modules': validated_modules,
        'payment_status': my_enrollment.statut_paiement if my_enrollment else 'non_défini',
        'upcoming_exams': 3,  # Placeholder
        'enrollment': EnrollmentSerializer(my_enrollment).data if my_enrollment else None
    }
    
    return Response(stats)


def compta_dashboard_stats(request):
    """Obtenir les statistiques du tableau de bord comptable."""
    total_revenue = Payment.objects.filter(statut='confirmé').aggregate(
        Sum('montant')
    )['montant__sum'] or 0
    
    pending_amount = Enrollment.objects.aggregate(
        total=Sum('montant_total'),
        paid=Sum('montant_paye')
    )
    pending = (pending_amount['total'] or 0) - (pending_amount['paid'] or 0)
    
    # Statistiques mensuelles
    current_month = timezone.now().month
    current_year = timezone.now().year
    monthly_revenue = Payment.objects.filter(
        statut='confirmé',
        date_paiement__month=current_month,
        date_paiement__year=current_year
    ).aggregate(Sum('montant'))['montant__sum'] or 0
    
    stats = {
        'total_revenue': total_revenue,
        'pending_amount': pending,
        'monthly_revenue': monthly_revenue,
        'total_payments': Payment.objects.filter(statut='confirmé').count()
    }
    
    return Response(stats)

