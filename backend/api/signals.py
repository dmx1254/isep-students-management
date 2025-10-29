"""
Signaux pour les actions automatiques.
"""


def create_grade_notification(academic_record):
    """Crée une notification lorsqu'une note est ajoutée."""
    from .models import Notification
    
    if hasattr(academic_record.student, 'user') and academic_record.student.user:
        message = f"Votre note pour {academic_record.course.titre} est disponible: {academic_record.note}/20"
        if academic_record.statut_validation == 'validé':
            message += " (Validé)"
        
        Notification.objects.create(
            user=academic_record.student.user,
            type='resultat',
            titre='Nouvelle note disponible',
            message=message,
            priority='medium'
        )

