from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    User, Student, Teacher, Course, AcademicRecord,
    Enrollment, Payment, Diploma, Notification
)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin pour le modèle User."""
    
    list_display = ['email', 'nom', 'prenom', 'role', 'is_active', 'date_joined']
    list_filter = ['role', 'is_active', 'is_staff']
    search_fields = ['email', 'nom', 'prenom']
    ordering = ['-date_joined']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Informations personnelles', {'fields': ('nom', 'prenom', 'role', 'avatar')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Dates importantes', {'fields': ('last_login', 'date_joined')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'nom', 'prenom', 'role', 'password1', 'password2'),
        }),
    )


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    """Admin pour le modèle Student."""
    
    list_display = ['matricule', 'nom', 'prenom', 'email', 'filiere', 'niveau', 'statut_inscription', 'moyenne_generale', 'created_at']
    list_filter = ['filiere', 'niveau', 'statut_inscription', 'created_at']
    search_fields = ['matricule', 'nom', 'prenom', 'email']
    ordering = ['-created_at']
    readonly_fields = ['matricule', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Informations de base', {
            'fields': ('matricule', 'user', 'nom', 'prenom', 'email', 'telephone')
        }),
        ('Informations académiques', {
            'fields': ('filiere', 'niveau', 'genre_etudiant', 'statut_inscription', 'moyenne_generale')
        }),
        ('Informations personnelles', {
            'fields': ('date_naissance', 'adresse')
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at')
        }),
    )


@admin.register(Teacher)
class TeacherAdmin(admin.ModelAdmin):
    """Admin pour le modèle Teacher."""
    
    list_display = ['nom', 'prenom', 'email', 'specialite', 'date_embauche']
    list_filter = ['specialite', 'date_embauche']
    search_fields = ['nom', 'prenom', 'email', 'specialite']
    ordering = ['-date_embauche']


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    """Admin pour le modèle Course."""
    
    list_display = ['code', 'titre', 'filiere', 'semestre', 'credits', 'enseignant']
    list_filter = ['filiere', 'semestre']
    search_fields = ['code', 'titre', 'description']
    ordering = ['filiere', 'semestre', 'code']


@admin.register(AcademicRecord)
class AcademicRecordAdmin(admin.ModelAdmin):
    """Admin pour le modèle AcademicRecord."""
    
    list_display = ['student', 'course', 'note', 'statut_validation', 'annee_academique', 'semestre', 'created_at']
    list_filter = ['statut_validation', 'annee_academique', 'semestre', 'created_at']
    search_fields = ['student__matricule', 'student__nom', 'course__code', 'course__titre']
    ordering = ['-created_at']
    readonly_fields = ['statut_validation', 'created_at', 'updated_at']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    """Admin pour le modèle Enrollment."""
    
    list_display = ['student', 'annee_academique', 'date_inscription', 'statut_paiement', 'montant_total', 'montant_paye']
    list_filter = ['statut_paiement', 'annee_academique', 'date_inscription']
    search_fields = ['student__matricule', 'student__nom']
    ordering = ['-date_inscription']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Admin pour le modèle Payment."""
    
    list_display = ['reference', 'student', 'montant', 'date_paiement', 'statut', 'mode_paiement']
    list_filter = ['statut', 'mode_paiement', 'date_paiement']
    search_fields = ['reference', 'student__matricule', 'student__nom']
    ordering = ['-date_paiement']
    readonly_fields = ['reference', 'created_at']


@admin.register(Diploma)
class DiplomaAdmin(admin.ModelAdmin):
    """Admin pour le modèle Diploma."""
    
    list_display = ['code', 'name', 'filiere', 'duration_years']
    list_filter = ['filiere']
    search_fields = ['code', 'name']
    filter_horizontal = ['required_courses']


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """Admin pour le modèle Notification."""
    
    list_display = ['titre', 'user', 'type', 'priority', 'is_read', 'delivered_at']
    list_filter = ['type', 'priority', 'is_read', 'delivered_at']
    search_fields = ['titre', 'message', 'user__email']
    ordering = ['-delivered_at']

