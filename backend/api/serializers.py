from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import (
    User, Student, Teacher, Course, Schedule, AcademicRecord,
    Enrollment, Payment, Diploma, Notification, CourseEnrollment
)


class UserSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle User."""
    
    password = serializers.CharField(write_only=True, required=False, validators=[validate_password])
    full_name = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = ['id', 'email', 'nom', 'prenom', 'role', 'avatar', 'full_name', 'password', 'is_active', 'date_joined']
        read_only_fields = ['id', 'date_joined']
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def create(self, validated_data):
        """Crée un utilisateur et génère un mot de passe si non fourni."""
        import secrets
        import string
        
        # Générer un mot de passe aléatoire sécurisé si non fourni
        password = validated_data.pop('password', None)
        if not password:
            # Générer un mot de passe : 8 caractères (lettres + chiffres)
            alphabet = string.ascii_letters + string.digits
            password = ''.join(secrets.choice(alphabet) for i in range(8))
            # Ajouter au moins un chiffre et une majuscule pour sécurité
            if not any(c.isdigit() for c in password):
                password = password[:-1] + secrets.choice(string.digits)
            if not any(c.isupper() for c in password):
                password = password[:-1] + secrets.choice(string.ascii_uppercase)
        
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        
        # Stocker le mot de passe généré dans l'instance pour l'afficher
        user._generated_password = password
        
        return user
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class StudentSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Student."""
    
    user_email = serializers.EmailField(source='user.email', read_only=True)
    password = serializers.CharField(write_only=True, required=False, help_text='Mot de passe (généré automatiquement si non fourni)')
    generated_password = serializers.SerializerMethodField()
    
    class Meta:
        model = Student
        fields = [
            'id', 'matricule', 'nom', 'prenom', 'email', 'telephone',
            'filiere', 'niveau', 'genre_etudiant', 'date_naissance',
            'adresse', 'statut_inscription', 'moyenne_generale',
            'user', 'user_email', 'password', 'generated_password',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'matricule', 'moyenne_generale', 'created_at', 'updated_at', 'generated_password']
    
    def get_generated_password(self, obj):
        """Retourne le mot de passe généré seulement lors de la création."""
        # Le mot de passe ne sera disponible que dans le contexte de création
        if hasattr(obj, '_generated_password'):
            return obj._generated_password
        return None
    
    def create(self, validated_data):
        """Crée un étudiant avec son compte User et génère un mot de passe."""
        import secrets
        import string
        
        # Générer un mot de passe aléatoire sécurisé si non fourni
        password = validated_data.pop('password', None)
        if not password:
            # Générer un mot de passe : 8 caractères (lettres + chiffres)
            alphabet = string.ascii_letters + string.digits
            password = ''.join(secrets.choice(alphabet) for i in range(8))
            # Ajouter au moins un chiffre et une majuscule pour sécurité
            if not any(c.isdigit() for c in password):
                password = password[:-1] + secrets.choice(string.digits)
            if not any(c.isupper() for c in password):
                password = password[:-1] + secrets.choice(string.ascii_uppercase)
        
        # Créer ou récupérer le User
        email = validated_data['email']
        user, user_created = User.objects.get_or_create(
            email=email,
            defaults={
                'nom': validated_data['nom'],
                'prenom': validated_data['prenom'],
                'role': 'etudiant',
                'is_active': True
            }
        )
        
        # Si le User vient d'être créé, définir le mot de passe
        if user_created:
            user.set_password(password)
            user.save()
        elif not user.check_password(password):
            # Si le User existait mais avec un autre mot de passe, mettre à jour
            user.set_password(password)
            user.save()
        
        # Créer l'étudiant et le lier au User
        validated_data['user'] = user
        student = super().create(validated_data)
        
        # Stocker le mot de passe généré dans l'instance pour l'afficher
        student._generated_password = password
        
        return student


class TeacherSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Teacher."""
    
    user_email = serializers.EmailField(source='user.email', read_only=True)
    course_count = serializers.SerializerMethodField()
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    metiers_list = serializers.SerializerMethodField()
    
    def validate_specialite(self, value):
        """Normaliser les valeurs de spécialité pour gérer les anciennes valeurs."""
        # Normaliser les variantes de spécialité
        specialite_mapping = {
            'Mécanique Automobile': 'Automobile',
            'Mecanique Automobile': 'Automobile',
            'automobile': 'Automobile',
            'tic': 'TIC',
            'Tic': 'TIC',
            'TIC': 'TIC',
            'Automobile': 'Automobile'
        }
        
        # Normaliser la valeur si elle existe dans le mapping
        normalized = specialite_mapping.get(value, value)
        
        # Vérifier que la valeur normalisée est un choix valide
        valid_choices = ['TIC', 'Automobile']
        if normalized not in valid_choices:
            raise serializers.ValidationError(
                f"La spécialité '{value}' n'est pas valide. Les choix valides sont: {', '.join(valid_choices)}"
            )
        
        return normalized
    
    def validate_matieres(self, value):
        """Valider que matieres est une liste."""
        if value is not None and not isinstance(value, list):
            # Si c'est une chaîne, tenter de la convertir en liste
            if isinstance(value, str):
                # Gérer les cas où c'est déjà formaté comme JSON ou séparé par virgules
                try:
                    import json
                    value = json.loads(value)
                except (json.JSONDecodeError, ValueError):
                    # Si ce n'est pas du JSON valide, traiter comme séparé par virgules
                    value = [m.strip() for m in value.split(',') if m.strip()]
            else:
                raise serializers.ValidationError("matieres doit être une liste.")
        return value or []
    
    class Meta:
        model = Teacher
        fields = [
            'id', 'nom', 'prenom', 'email', 'telephone',
            'specialite', 'metier', 'metiers_list', 'matieres', 'salaire', 'date_embauche',
            'user', 'user_email', 'course_count', 'password',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']
        extra_kwargs = {
            'user': {'read_only': True}
        }
    
    def get_metiers_list(self, obj):
        """Retourne la liste des métiers comme un tableau."""
        return obj.get_metiers_list()
    
    def get_course_count(self, obj):
        return obj.courses.count()
    
    def create(self, validated_data):
        """Crée un enseignant avec son compte User et génère un mot de passe."""
        import secrets
        import string
        
        # Générer un mot de passe aléatoire sécurisé si non fourni
        password = validated_data.pop('password', None)
        if not password:
            # Générer un mot de passe : 8 caractères (lettres + chiffres)
            alphabet = string.ascii_letters + string.digits
            password = ''.join(secrets.choice(alphabet) for i in range(8))
            # Ajouter au moins un chiffre et une majuscule pour sécurité
            if not any(c.isdigit() for c in password):
                password = password[:-1] + secrets.choice(string.digits)
            if not any(c.isupper() for c in password):
                password = password[:-1] + secrets.choice(string.ascii_uppercase)
        
        # Créer ou récupérer le User
        email = validated_data['email']
        user, user_created = User.objects.get_or_create(
            email=email,
            defaults={
                'nom': validated_data['nom'],
                'prenom': validated_data['prenom'],
                'role': 'enseignant',
                'is_active': True
            }
        )
        
        # Si le User vient d'être créé, définir le mot de passe
        if user_created:
            user.set_password(password)
            user.save()
        elif not user.check_password(password):
            # Si le User existait mais avec un autre mot de passe, mettre à jour
            user.set_password(password)
            user.save()
        
        # Créer l'enseignant et le lier au User
        validated_data['user'] = user
        teacher = super().create(validated_data)
        
        # Stocker le mot de passe pour qu'il puisse être retourné
        teacher._generated_password = password
        
        return teacher
    
    def update(self, instance, validated_data):
        """Met à jour un enseignant et gère le changement de mot de passe."""
        password = validated_data.pop('password', None)
        # Exclure le champ 'user' car il est géré séparément
        user_field = validated_data.pop('user', None)
        
        # Si l'email a changé, mettre à jour ou créer le User
        email_changed = False
        if 'email' in validated_data:
            new_email = validated_data['email']
            if instance.email != new_email:
                email_changed = True
        
        # Mettre à jour les champs de l'enseignant (sans 'user' qui est géré séparément)
        for attr, value in validated_data.items():
            # Ignorer les champs read-only ou gérés séparément
            if attr not in ['user', 'user_email', 'course_count', 'metiers_list']:
                setattr(instance, attr, value)
        
        # Gérer la mise à jour du User si nécessaire
        if email_changed and instance.user:
            # Si l'email change, mettre à jour le User ou créer un nouveau
            try:
                # Vérifier si un User avec le nouvel email existe déjà
                existing_user = User.objects.get(email=instance.email)
                if existing_user != instance.user:
                    # Si c'est un autre User, le lier à cet enseignant
                    instance.user = existing_user
                else:
                    # Même User, mettre à jour son email
                    instance.user.email = instance.email
                    instance.user.save()
            except User.DoesNotExist:
                # Aucun User avec ce nouvel email, mettre à jour l'email du User existant
                instance.user.email = instance.email
                instance.user.save()
        
        # Si un nouveau mot de passe est fourni, le mettre à jour sur le User associé
        if password:
            if instance.user:
                instance.user.set_password(password)
                instance.user.save()
                # Stocker le nouveau mot de passe pour qu'il puisse être retourné
                instance._generated_password = password
            else:
                # Si pas de User associé, créer un User
                user, created = User.objects.get_or_create(
                    email=instance.email,
                    defaults={
                        'nom': instance.nom,
                        'prenom': instance.prenom,
                        'role': 'enseignant',
                        'is_active': True
                    }
                )
                if created:
                    user.set_password(password)
                    user.save()
                instance.user = user
                instance._generated_password = password
        
        instance.save()
        return instance


class CourseSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Course."""
    
    enseignant_nom = serializers.SerializerMethodField()
    enseignant_id = serializers.SerializerMethodField()  # Alias pour le frontend
    student_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = [
            'id', 'code', 'titre', 'description', 'credits',
            'semestre', 'filiere', 'enseignant', 'enseignant_id', 'enseignant_nom',
            'student_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'enseignant_id', 'created_at', 'updated_at']
    
    def get_enseignant_id(self, obj):
        """Retourne l'ID de l'enseignant pour compatibilité frontend."""
        return str(obj.enseignant.id) if obj.enseignant else None
    
    def get_enseignant_nom(self, obj):
        if obj.enseignant:
            return f"{obj.enseignant.prenom} {obj.enseignant.nom}"
        return None
    
    def get_student_count(self, obj):
        return obj.academic_records.values('student').distinct().count()


class ScheduleSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Schedule."""
    
    course_code = serializers.CharField(source='course.code', read_only=True)
    course_titre = serializers.CharField(source='course.titre', read_only=True)
    course_id = serializers.SerializerMethodField()
    enseignant_nom = serializers.SerializerMethodField()
    salle_choices = serializers.SerializerMethodField()
    
    class Meta:
        model = Schedule
        fields = [
            'id', 'course', 'course_id', 'course_code', 'course_titre',
            'jour_semaine', 'heure_debut', 'heure_fin', 'salle', 'salle_choices',
            'enseignant_nom', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'course_id', 'created_at', 'updated_at']
    
    def get_course_id(self, obj):
        return str(obj.course.id) if obj.course else None
    
    def get_enseignant_nom(self, obj):
        if obj.course and obj.course.enseignant:
            return f"{obj.course.enseignant.prenom} {obj.course.enseignant.nom}"
        return None
    
    def get_salle_choices(self, obj):
        """Retourne la liste des salles disponibles."""
        return [choice[0] for choice in Schedule.SALLE_CHOICES]
    
    def validate(self, attrs):
        """Validation personnalisée pour vérifier les conflits."""
        # Récupérer l'instance existante si on est en mode update
        instance = self.instance
        
        # Créer une instance temporaire pour la validation
        schedule = Schedule(
            course=attrs.get('course', instance.course if instance else None),
            jour_semaine=attrs.get('jour_semaine', instance.jour_semaine if instance else None),
            heure_debut=attrs.get('heure_debut', instance.heure_debut if instance else None),
            heure_fin=attrs.get('heure_fin', instance.heure_fin if instance else None),
            salle=attrs.get('salle', instance.salle if instance else None)
        )
        
        if instance:
            schedule.id = instance.id
        
        try:
            schedule.clean()
        except Exception as e:
            raise serializers.ValidationError(str(e))
        
        return attrs


class CourseEnrollmentSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle CourseEnrollment (inscription aux cours)."""
    
    student_id = serializers.SerializerMethodField()
    student_nom = serializers.SerializerMethodField()
    student_matricule = serializers.CharField(source='student.matricule', read_only=True)
    course_id = serializers.SerializerMethodField()
    course_code = serializers.CharField(source='course.code', read_only=True)
    course_titre = serializers.CharField(source='course.titre', read_only=True)
    course_semestre = serializers.IntegerField(source='course.semestre', read_only=True)
    
    class Meta:
        model = CourseEnrollment
        fields = [
            'id', 'student', 'student_id', 'student_nom', 'student_matricule',
            'course', 'course_id', 'course_code', 'course_titre', 'course_semestre',
            'annee_academique', 'date_inscription', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'student_id', 'course_id', 'date_inscription', 'created_at', 'updated_at']
    
    def get_student_id(self, obj):
        return str(obj.student.id) if obj.student else None
    
    def get_student_nom(self, obj):
        return f"{obj.student.prenom} {obj.student.nom}"
    
    def get_course_id(self, obj):
        return str(obj.course.id) if obj.course else None


class AcademicRecordSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle AcademicRecord."""
    
    student_nom = serializers.SerializerMethodField()
    student_id = serializers.SerializerMethodField()  # Alias pour le frontend
    student_matricule = serializers.CharField(source='student.matricule', read_only=True)
    course_id = serializers.SerializerMethodField()  # Alias pour le frontend
    course_code = serializers.CharField(source='course.code', read_only=True)
    course_titre = serializers.CharField(source='course.titre', read_only=True)
    enseignant_id = serializers.SerializerMethodField()  # Alias pour le frontend
    enseignant_nom = serializers.SerializerMethodField()
    
    class Meta:
        model = AcademicRecord
        fields = [
            'id', 'student', 'student_id', 'student_nom', 'student_matricule',
            'course', 'course_id', 'course_code', 'course_titre',
            'annee_academique', 'semestre', 'note', 'statut_validation',
            'enseignant', 'enseignant_id', 'enseignant_nom', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'student_id', 'course_id', 'enseignant_id', 'statut_validation', 'created_at', 'updated_at']
    
    def get_student_id(self, obj):
        """Retourne l'ID de l'étudiant pour compatibilité frontend."""
        return str(obj.student.id) if obj.student else None
    
    def get_student_nom(self, obj):
        return f"{obj.student.prenom} {obj.student.nom}"
    
    def get_course_id(self, obj):
        """Retourne l'ID du cours pour compatibilité frontend."""
        return str(obj.course.id) if obj.course else None
    
    def get_enseignant_id(self, obj):
        """Retourne l'ID de l'enseignant pour compatibilité frontend."""
        return str(obj.enseignant.id) if obj.enseignant else None
    
    def get_enseignant_nom(self, obj):
        if obj.enseignant:
            return f"{obj.enseignant.prenom} {obj.enseignant.nom}"
        return None
    
    def create(self, validated_data):
        print(f"📤 AcademicRecordSerializer.create - validated_data: {validated_data}")
        
        # Attribution automatique de l'enseignant si le cours en a un
        course = validated_data.get('course')
        if course and course.enseignant and not validated_data.get('enseignant'):
            validated_data['enseignant'] = course.enseignant
            print(f"✅ Enseignant assigné automatiquement: {course.enseignant}")
        
        # Récupération du semestre du cours si non fourni
        if 'semestre' not in validated_data and course:
            validated_data['semestre'] = course.semestre
            print(f"✅ Semestre assigné du cours: {course.semestre}")
        
        # Calcul automatique du statut_validation en fonction de la note
        note = validated_data.get('note', 0)
        statut_validation = 'validé' if note >= 10 else 'non_validé'
        validated_data['statut_validation'] = statut_validation
        print(f"✅ Statut calculé: {statut_validation} (note: {note})")
        
        record = super().create(validated_data)
        print(f"✅ Enregistrement créé avec ID: {record.id}")
        
        # Création de la notification pour l'étudiant
        try:
            from .signals import create_grade_notification
            create_grade_notification(record)
            print(f"✅ Notification créée pour l'étudiant")
        except Exception as e:
            print(f"⚠️ Erreur création notification: {e}")
        
        return record


class EnrollmentSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Enrollment."""
    
    student_nom = serializers.SerializerMethodField()
    student_matricule = serializers.CharField(source='student.matricule', read_only=True)
    student_filiere = serializers.CharField(source='student.filiere', read_only=True)
    solde_restant = serializers.ReadOnlyField()
    
    class Meta:
        model = Enrollment
        fields = [
            'id', 'student', 'student_nom', 'student_matricule', 'student_filiere',
            'annee_academique', 'date_inscription', 'statut_paiement',
            'montant_total', 'montant_paye', 'solde_restant',
            'certificat_inscription_path', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'montant_paye', 'created_at', 'updated_at']
    
    def get_student_nom(self, obj):
        return f"{obj.student.prenom} {obj.student.nom}"
    
    def create(self, validated_data):
        enrollment = super().create(validated_data)
        
        # Création de la notification pour l'étudiant
        if hasattr(enrollment.student, 'user') and enrollment.student.user:
            Notification.objects.create(
                user=enrollment.student.user,
                type='inscription',
                titre='Inscription confirmée',
                message=f"Votre inscription pour l'année {enrollment.annee_academique} a été confirmée.",
                priority='medium'
            )
        
        return enrollment


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Payment."""
    
    student_nom = serializers.SerializerMethodField()
    student_matricule = serializers.CharField(source='student.matricule', read_only=True)
    enrollment_annee = serializers.CharField(source='enrollment.annee_academique', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id', 'student', 'student_nom', 'student_matricule',
            'enrollment', 'enrollment_annee', 'montant', 'date_paiement',
            'mode_paiement', 'statut', 'reference', 'description', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_student_nom(self, obj):
        return f"{obj.student.prenom} {obj.student.nom}"
    
    def create(self, validated_data):
        payment = super().create(validated_data)
        
        # Création de la notification pour l'étudiant
        if hasattr(payment.student, 'user') and payment.student.user:
            Notification.objects.create(
                user=payment.student.user,
                type='paiement',
                titre=f'Paiement {payment.statut}',
                message=f"Votre paiement de {payment.montant} CFA a été enregistré avec le statut: {payment.statut}.",
                priority='medium'
            )
        
        return payment


class DiplomaSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Diploma."""
    
    required_course_details = CourseSerializer(source='required_courses', many=True, read_only=True)
    required_course_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Course.objects.all(),
        source='required_courses',
        write_only=True
    )
    eligible_student_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Diploma
        fields = [
            'id', 'code', 'name', 'filiere', 'duration_years',
            'required_courses', 'required_course_details', 'required_course_ids',
            'eligible_student_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_eligible_student_count(self, obj):
        return len(obj.get_eligible_students())


class DiplomaEligibleStudentsSerializer(serializers.Serializer):
    """Serializer pour les étudiants éligibles à un diplôme."""
    
    students = StudentSerializer(many=True)
    diploma = DiplomaSerializer()


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Notification."""
    
    user_nom = serializers.SerializerMethodField()
    
    class Meta:
        model = Notification
        fields = [
            'id', 'user', 'user_nom', 'type', 'titre', 'message',
            'is_read', 'priority', 'delivered_at'
        ]
        read_only_fields = ['id', 'delivered_at']
    
    def get_user_nom(self, obj):
        return f"{obj.user.prenom} {obj.user.nom}"


class DashboardStatsSerializer(serializers.Serializer):
    """Serializer pour les statistiques du tableau de bord."""
    
    total_students = serializers.IntegerField()
    total_enrollments = serializers.IntegerField()
    total_payments = serializers.DecimalField(max_digits=15, decimal_places=2)
    pending_payments = serializers.IntegerField()
    average_grade = serializers.DecimalField(max_digits=5, decimal_places=2)
    students_per_filiere = serializers.DictField()
    monthly_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    success_rate = serializers.DecimalField(max_digits=5, decimal_places=2)


class LoginSerializer(serializers.Serializer):
    """Serializer pour la connexion."""
    
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=User.ROLE_CHOICES, required=False)


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer pour l'inscription d'un utilisateur."""
    
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['email', 'nom', 'prenom', 'role', 'password', 'password2']
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Les mots de passe ne correspondent pas."})
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        return user

