# Generated manually for adding salle choices to Schedule model

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0005_add_metier_to_teacher'),
    ]

    operations = [
        # Modifier le champ salle pour accepter uniquement les choix définis
        # Note: Django ne modifie pas automatiquement le type, donc on utilise AlterField
        migrations.AlterField(
            model_name='schedule',
            name='salle',
            field=models.CharField(
                blank=True, 
                choices=[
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
                ],
                max_length=50,
                null=True,
                verbose_name='Salle'
            ),
        ),
    ]

