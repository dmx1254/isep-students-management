from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone
import uuid


class UserManager(BaseUserManager):
    """Gestionnaire personnalisé pour le modèle User."""
    
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('L\'adresse email est obligatoire')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser doit avoir is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser doit avoir is_superuser=True.')
        
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Modèle utilisateur personnalisé."""
    
    ROLE_CHOICES = [
        ('admin', 'Administrateur'),
        ('enseignant', 'Enseignant'),
        ('compta', 'Comptable'),
        ('etudiant', 'Étudiant'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, verbose_name='Email')
    nom = models.CharField(max_length=100, verbose_name='Nom')
    prenom = models.CharField(max_length=100, verbose_name='Prénom')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='etudiant', verbose_name='Rôle')
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True, verbose_name='Avatar')
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['nom', 'prenom']
    
    class Meta:
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'
        ordering = ['-date_joined']
    
    def __str__(self):
        return f"{self.prenom} {self.nom} ({self.email})"
    
    @property
    def full_name(self):
        return f"{self.prenom} {self.nom}"


class Student(models.Model):
    """Modèle Étudiant."""
    
    FILIERE_CHOICES = [
        ('FCA', 'Froid & Climatisation Automobile'),
        ('CPA', 'Carrosserie & Peinture Automobile'),
        ('EEA', 'Électricité Électronique Automobile'),
        ('EMA', 'Électronique Mécanique Automobile'),
        ('ABD', 'Administration de Base de Données'),
        ('APD', 'Analyse et Programmation'),
        ('DBE', 'Développement et Base de Données'),
        ('DFE', 'Développement Frontend'),
        ('ASSC', 'Administration Système et Sécurité'),
        ('RSIOT', 'Réseaux et Sécurité IoT'),
    ]
    
    STATUT_CHOICES = [
        ('inscrit', 'Inscrit'),
        ('en_attente', 'En Attente'),
        ('suspendu', 'Suspendu'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True, related_name='student_profile')
    matricule = models.CharField(max_length=50, unique=True, verbose_name='Matricule')
    nom = models.CharField(max_length=100, verbose_name='Nom')
    prenom = models.CharField(max_length=100, verbose_name='Prénom')
    email = models.EmailField(verbose_name='Email')
    telephone = models.CharField(max_length=20, verbose_name='Téléphone')
    filiere = models.CharField(max_length=10, choices=FILIERE_CHOICES, verbose_name='Filière')
    niveau = models.CharField(max_length=50, verbose_name='Niveau')
    genre_etudiant = models.CharField(max_length=50, verbose_name='Genre Étudiant')
    date_naissance = models.DateField(verbose_name='Date de Naissance')
    adresse = models.TextField(verbose_name='Adresse')
    statut_inscription = models.CharField(max_length=20, choices=STATUT_CHOICES, default='en_attente', verbose_name='Statut Inscription')
    moyenne_generale = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, verbose_name='Moyenne Générale')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Date de Création')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Dernière Mise à Jour')
    
    class Meta:
        verbose_name = 'Étudiant'
        verbose_name_plural = 'Étudiants'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.matricule} - {self.prenom} {self.nom}"
    
    def save(self, *args, **kwargs):
        # Génération automatique du matricule si non fourni
        if not self.matricule:
            year = timezone.now().year
            last_student = Student.objects.filter(matricule__startswith=f'ISEP{year}').order_by('-matricule').first()
            if last_student:
                last_number = int(last_student.matricule.split('-')[-1])
                new_number = last_number + 1
            else:
                new_number = 1
            self.matricule = f'ISEP{year}-{str(new_number).zfill(3)}'
        super().save(*args, **kwargs)


class Teacher(models.Model):
    """Modèle Enseignant."""
    
    SPECIALITE_CHOICES = [
        ('TIC', 'TIC'),
        ('Automobile', 'Automobile'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True, related_name='teacher_profile')
    nom = models.CharField(max_length=100, verbose_name='Nom')
    prenom = models.CharField(max_length=100, verbose_name='Prénom')
    email = models.EmailField(verbose_name='Email')
    telephone = models.CharField(max_length=20, verbose_name='Téléphone')
    specialite = models.CharField(max_length=20, choices=SPECIALITE_CHOICES, verbose_name='Spécialité')
    metier = models.CharField(max_length=200, null=True, blank=True, verbose_name='Métier', help_text='Valeurs séparées par des virgules (ex: TIC, Automobile)')
    matieres = models.JSONField(default=list, verbose_name='Matières')
    salaire = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, verbose_name='Salaire')
    date_embauche = models.DateField(verbose_name='Date d\'Embauche')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Enseignant'
        verbose_name_plural = 'Enseignants'
        ordering = ['-date_embauche']
    
    def __str__(self):
        return f"{self.prenom} {self.nom} - {self.specialite}"
    
    def get_metiers_list(self):
        """Retourne la liste des métiers séparés par virgules."""
        if self.metier:
            return [m.strip() for m in self.metier.split(',') if m.strip()]
        return []


class Course(models.Model):
    """Modèle Cours."""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True, verbose_name='Code')
    titre = models.CharField(max_length=200, verbose_name='Titre')
    description = models.TextField(null=True, blank=True, verbose_name='Description')
    credits = models.IntegerField(verbose_name='Crédits')
    semestre = models.IntegerField(verbose_name='Semestre')
    filiere = models.CharField(max_length=10, verbose_name='Filière')
    enseignant = models.ForeignKey(Teacher, on_delete=models.SET_NULL, null=True, blank=True, related_name='courses', verbose_name='Enseignant')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Cours'
        verbose_name_plural = 'Cours'
        ordering = ['filiere', 'semestre', 'code']
    
    def __str__(self):
        return f"{self.code} - {self.titre}"


class Schedule(models.Model):
    """Modèle Emploi du Temps."""
    
    JOUR_CHOICES = [
        ('lundi', 'Lundi'),
        ('mardi', 'Mardi'),
        ('mercredi', 'Mercredi'),
        ('jeudi', 'Jeudi'),
        ('vendredi', 'Vendredi'),
        ('samedi', 'Samedi'),
    ]
    
    SALLE_CHOICES = [
        ('C314', 'C314'),
        ('C212', 'C212'),
        ('C311', 'C311'),
        ('C313', 'C313'),
        ('C401', 'C401'),
        ('C408', 'C408'),
        ('C312', 'C312'),
        ('Amphithéâtre', 'Amphithéâtre'),
        ('C402', 'C402'),
        ('C303', 'C303'),
        ('C304', 'C304'),
        ('C407', 'C407'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='schedules', verbose_name='Cours')
    jour_semaine = models.CharField(max_length=20, choices=JOUR_CHOICES, verbose_name='Jour de la Semaine')
    heure_debut = models.TimeField(verbose_name='Heure de Début')
    heure_fin = models.TimeField(verbose_name='Heure de Fin')
    salle = models.CharField(max_length=50, choices=SALLE_CHOICES, null=True, blank=True, verbose_name='Salle')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Emploi du Temps'
        verbose_name_plural = 'Emplois du Temps'
        ordering = ['jour_semaine', 'heure_debut']
        # Empêcher les conflits de salles
        unique_together = [['jour_semaine', 'heure_debut', 'salle']]
    
    def __str__(self):
        return f"{self.course.code} - {self.jour_semaine} {self.heure_debut}-{self.heure_fin} ({self.salle or 'Salle non définie'})"
    
    def clean(self):
        """Valide que l'enseignant n'est pas assigné à deux cours en même temps."""
        from django.core.exceptions import ValidationError
        
        # Vérifier que le cours a un enseignant
        if not self.course or not self.course.enseignant:
            return  # Pas de validation si pas d'enseignant
        
        enseignant = self.course.enseignant
        
        # Chercher les conflits : même jour, même heure, même enseignant
        conflits = Schedule.objects.filter(
            course__enseignant=enseignant,
            jour_semaine=self.jour_semaine
        ).exclude(
            id=self.id if self.id else None
        )
        
        # Vérifier s'il y a un chevauchement d'horaires
        for conflit in conflits:
            # Vérifier si les horaires se chevauchent
            if not (self.heure_fin <= conflit.heure_debut or self.heure_debut >= conflit.heure_fin):
                raise ValidationError(
                    f"L'enseignant {enseignant.prenom} {enseignant.nom} est déjà assigné au cours "
                    f"'{conflit.course.code}' le {self.get_jour_semaine_display()} "
                    f"de {conflit.heure_debut} à {conflit.heure_fin}. "
                    f"Les horaires se chevauchent avec {self.heure_debut}-{self.heure_fin}."
                )
        
        # Vérifier aussi les conflits de salle (si la salle est spécifiée)
        if self.salle:
            conflits_salle = Schedule.objects.filter(
                jour_semaine=self.jour_semaine,
                salle=self.salle
            ).exclude(
                id=self.id if self.id else None
            )
            
            for conflit_salle in conflits_salle:
                # Vérifier si les horaires se chevauchent
                if not (self.heure_fin <= conflit_salle.heure_debut or self.heure_debut >= conflit_salle.heure_fin):
                    raise ValidationError(
                        f"La salle {self.salle} est déjà occupée le {self.get_jour_semaine_display()} "
                        f"de {conflit_salle.heure_debut} à {conflit_salle.heure_fin} par le cours "
                        f"'{conflit_salle.course.code}'."
                    )
    
    def save(self, *args, **kwargs):
        """Override save pour valider avant sauvegarde."""
        self.full_clean()  # Appelle clean() et validate()
        super().save(*args, **kwargs)


class CourseEnrollment(models.Model):
    """Modèle d'inscription d'un étudiant à un cours."""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='course_enrollments', verbose_name='Étudiant')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='course_enrollments', verbose_name='Cours')
    annee_academique = models.CharField(max_length=20, verbose_name='Année Académique')
    date_inscription = models.DateField(auto_now_add=True, verbose_name='Date d\'Inscription')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Inscription au Cours'
        verbose_name_plural = 'Inscriptions aux Cours'
        unique_together = ('student', 'course', 'annee_academique')
        ordering = ['-created_at']
    
    def __str__(self):
        return f'{self.student} - {self.course} ({self.annee_academique})'


class AcademicRecord(models.Model):
    """Modèle Relevé Académique pour les notes des étudiants."""
    
    STATUT_CHOICES = [
        ('validé', 'Validé'),
        ('non_validé', 'Non Validé'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='academic_records', verbose_name='Étudiant')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='academic_records', verbose_name='Cours')
    annee_academique = models.CharField(max_length=20, verbose_name='Année Académique')
    semestre = models.IntegerField(verbose_name='Semestre')
    note = models.DecimalField(max_digits=5, decimal_places=2, verbose_name='Note')
    statut_validation = models.CharField(max_length=20, choices=STATUT_CHOICES, verbose_name='Statut Validation')
    enseignant = models.ForeignKey(Teacher, on_delete=models.SET_NULL, null=True, blank=True, related_name='graded_records', verbose_name='Enseignant')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Relevé Académique'
        verbose_name_plural = 'Relevés Académiques'
        ordering = ['-created_at']
        unique_together = ['student', 'course', 'annee_academique', 'semestre']
    
    def __str__(self):
        return f"{self.student.matricule} - {self.course.code} - {self.note}/20"
    
    def save(self, *args, **kwargs):
        # Validation automatique basée sur la note (>= 10 pour valider)
        if self.note >= 10:
            self.statut_validation = 'validé'
        else:
            self.statut_validation = 'non_validé'
        super().save(*args, **kwargs)
        
        # Mise à jour de la moyenne générale de l'étudiant
        self.update_student_average()
    
    def update_student_average(self):
        """Met à jour la moyenne générale de l'étudiant."""
        records = AcademicRecord.objects.filter(student=self.student)
        if records.exists():
            total = sum([float(record.note) for record in records])
            average = total / records.count()
            self.student.moyenne_generale = round(average, 2)
            self.student.save()


class Enrollment(models.Model):
    """Modèle Inscription."""
    
    STATUT_PAIEMENT_CHOICES = [
        ('payé', 'Payé'),
        ('non_payé', 'Non Payé'),
        ('partiel', 'Partiel'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='enrollments', verbose_name='Étudiant')
    annee_academique = models.CharField(max_length=20, verbose_name='Année Académique')
    date_inscription = models.DateField(verbose_name='Date d\'Inscription')
    statut_paiement = models.CharField(max_length=20, choices=STATUT_PAIEMENT_CHOICES, default='non_payé', verbose_name='Statut Paiement')
    montant_total = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Montant Total')
    montant_paye = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Montant Payé')
    certificat_inscription_path = models.FileField(upload_to='certificats/', null=True, blank=True, verbose_name='Certificat d\'Inscription')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Inscription'
        verbose_name_plural = 'Inscriptions'
        ordering = ['-date_inscription']
        unique_together = ['student', 'annee_academique']
    
    def __str__(self):
        return f"{self.student.matricule} - {self.annee_academique}"
    
    @property
    def solde_restant(self):
        return self.montant_total - self.montant_paye


class Payment(models.Model):
    """Modèle Paiement."""
    
    STATUT_CHOICES = [
        ('confirmé', 'Confirmé'),
        ('en_attente', 'En Attente'),
        ('échoué', 'Échoué'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='payments', verbose_name='Étudiant')
    enrollment = models.ForeignKey(Enrollment, on_delete=models.SET_NULL, null=True, blank=True, related_name='payments', verbose_name='Inscription')
    montant = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Montant')
    date_paiement = models.DateTimeField(verbose_name='Date de Paiement')
    mode_paiement = models.CharField(max_length=100, verbose_name='Mode de Paiement')
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='en_attente', verbose_name='Statut')
    reference = models.CharField(max_length=100, unique=True, verbose_name='Référence')
    description = models.TextField(verbose_name='Description')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Paiement'
        verbose_name_plural = 'Paiements'
        ordering = ['-date_paiement']
    
    def __str__(self):
        return f"{self.reference} - {self.student.matricule} - {self.montant} CFA"
    
    def save(self, *args, **kwargs):
        # Génération de la référence si non fournie
        if not self.reference:
            date_str = timezone.now().strftime('%Y%m%d')
            last_payment = Payment.objects.filter(reference__startswith=f'PAY-{date_str}').order_by('-reference').first()
            if last_payment:
                last_number = int(last_payment.reference.split('-')[-1])
                new_number = last_number + 1
            else:
                new_number = 1
            self.reference = f'PAY-{date_str}-{str(new_number).zfill(3)}'
        
        super().save(*args, **kwargs)
        
        # Mise à jour du statut de paiement de l'inscription si le paiement est confirmé
        if self.statut == 'confirmé' and self.enrollment:
            self.update_enrollment_status()
    
    def update_enrollment_status(self):
        """Met à jour le statut de paiement de l'inscription selon le total des paiements."""
        if self.enrollment:
            total_paid = Payment.objects.filter(
                enrollment=self.enrollment,
                statut='confirmé'
            ).aggregate(models.Sum('montant'))['montant__sum'] or 0
            
            self.enrollment.montant_paye = total_paid
            
            if total_paid >= self.enrollment.montant_total:
                self.enrollment.statut_paiement = 'payé'
            elif total_paid > 0:
                self.enrollment.statut_paiement = 'partiel'
            else:
                self.enrollment.statut_paiement = 'non_payé'
            
            self.enrollment.save()


class Diploma(models.Model):
    """Modèle Diplôme."""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True, verbose_name='Code')
    name = models.CharField(max_length=200, verbose_name='Nom')
    filiere = models.CharField(max_length=10, verbose_name='Filière')
    duration_years = models.IntegerField(verbose_name='Durée (années)')
    required_courses = models.ManyToManyField(Course, related_name='diplomas', verbose_name='Cours Requis')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Diplôme'
        verbose_name_plural = 'Diplômes'
        ordering = ['filiere', 'name']
    
    def __str__(self):
        return f"{self.code} - {self.name}"
    
    def get_eligible_students(self):
        """Récupère les étudiants éligibles pour ce diplôme."""
        eligible_students = []
        
        # Récupère tous les étudiants de la même filière
        students = Student.objects.filter(
            filiere=self.filiere,
            statut_inscription='inscrit'
        )
        
        required_course_ids = list(self.required_courses.values_list('id', flat=True))
        
        for student in students:
            # Récupère les cours validés pour cet étudiant
            validated_courses = AcademicRecord.objects.filter(
                student=student,
                statut_validation='validé'
            ).values_list('course_id', flat=True)
            
            # Vérifie si l'étudiant a validé tous les cours requis
            if all(course_id in validated_courses for course_id in required_course_ids):
                eligible_students.append(student)
        
        return eligible_students


class Notification(models.Model):
    """Modèle Notification."""
    
    TYPE_CHOICES = [
        ('paiement', 'Paiement'),
        ('examen', 'Examen'),
        ('resultat', 'Résultat'),
        ('inscription', 'Inscription'),
        ('rappel', 'Rappel'),
        ('diplome', 'Diplôme'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Basse'),
        ('medium', 'Moyenne'),
        ('high', 'Haute'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications', verbose_name='Utilisateur')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, verbose_name='Type')
    titre = models.CharField(max_length=200, verbose_name='Titre')
    message = models.TextField(verbose_name='Message')
    is_read = models.BooleanField(default=False, verbose_name='Lu')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium', verbose_name='Priorité')
    delivered_at = models.DateTimeField(auto_now_add=True, verbose_name='Date de Livraison')
    
    class Meta:
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        ordering = ['-delivered_at']
    
    def __str__(self):
        return f"{self.titre} - {self.user.email}"

