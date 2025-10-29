# -*- coding: utf-8 -*-
"""
Script pour corriger l'encodage des titres de cours.
Utilisation: python manage.py shell < fix_course_encoding.py
"""

import os
import django
import sys

# Forcer l'encodage UTF-8 pour l'environnement Python
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'isep_backend.settings')
django.setup()

from api.models import Course

print("🔧 Correction de l'encodage des titres de cours...\n")

# Mapping des corrections d'encodage
corrections = {
    'CybersÃ©curitÃ©': 'Cybersécurité',
    'Ã‰tat Finance': 'État Finance',
    'Réalisation de projets': 'Réalisation de projets',  # Vérifier si celui-ci est corrompu
    'Avancé': 'Avancé',  # Vérifier
    'Colorimétrie': 'Colorimétrie',  # Vérifier
    'Électricité': 'Électricité',  # Vérifier
    'Électronique': 'Électronique',  # Vérifier
}

# Dictionnaire des titres corrects par code
correct_titles = {
    'DBE-015': 'État Finance',
    'ASSC-007': 'Cybersécurité',
}

# Mapping des corrections d'encodage UTF-8 mal interprétées
encoding_fixes = {
    'CybersÃ©curitÃ©': 'Cybersécurité',
    'Ã‰tat Finance': 'État Finance',
    'RÃ©alisation': 'Réalisation',
    'AvancÃ©': 'Avancé',
    'ColorimÃ©trie': 'Colorimétrie',
    'Ã‰lectricitÃ©': 'Électricité',
    'Ã‰lectronique': 'Électronique',
    'MÃ©rise': 'Mérise',
    'SidibÃ©': 'Sidibé',
    'SoumarÃ©': 'Soumaré',
    'KaÃ¯ta': 'Kaïta',
}

# Corriger les cours avec des problèmes d'encodage
courses_updated = 0
for course in Course.objects.all():
    old_title = course.titre
    modified = False
    
    # D'abord, corriger par code spécifique si disponible
    if course.code in correct_titles:
        course.titre = correct_titles[course.code]
        modified = True
    else:
        # Essayer de corriger avec le mapping d'encodage
        for corrupted, correct in encoding_fixes.items():
            if corrupted in course.titre:
                course.titre = course.titre.replace(corrupted, correct)
                modified = True
                break
    
    # Vérifier aussi les caractères corrompus génériques
    if not modified and ('Ã©' in course.titre or 'Ã‰' in course.titre or 'Ã' in course.titre):
        # Tentative de correction automatique basée sur des patterns
        if 'Ã©' in course.titre:
            course.titre = course.titre.replace('Ã©', 'é')
            modified = True
        if 'Ã‰' in course.titre:
            course.titre = course.titre.replace('Ã‰', 'É')
            modified = True
        if 'Ã¯' in course.titre:
            course.titre = course.titre.replace('Ã¯', 'ï')
            modified = True
    
    if modified:
        course.save()
        print(f"✅ Corrigé: {course.code}")
        print(f"   Avant: {old_title}")
        print(f"   Après: {course.titre}")
        courses_updated += 1

if courses_updated > 0:
    print(f"\n✅ {courses_updated} cours corrigés avec succès!")
else:
    print("\n✅ Aucun problème d'encodage détecté.")

