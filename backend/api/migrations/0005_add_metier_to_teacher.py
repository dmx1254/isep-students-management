# Generated manually for adding metier field and modifying specialite to choices

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0004_alter_academicrecord_unique_together'),
    ]

    operations = [
        # D'abord, ajouter le champ metier comme nullable
        migrations.AddField(
            model_name='teacher',
            name='metier',
            field=models.CharField(blank=True, help_text='Valeurs séparées par des virgules (ex: TIC, Automobile)', max_length=200, null=True, verbose_name='Métier'),
        ),
        # Ensuite, modifier le champ specialite pour qu'il accepte seulement les choix
        migrations.AlterField(
            model_name='teacher',
            name='specialite',
            field=models.CharField(choices=[('TIC', 'TIC'), ('Automobile', 'Automobile')], max_length=20, verbose_name='Spécialité'),
        ),
    ]

