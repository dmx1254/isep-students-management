# -*- coding: utf-8 -*-
"""
Script pour créer tous les cours et professeurs par filière selon les spécifications.
Utilisation: python manage.py shell < create_all_courses_and_teachers.py
"""

import os
import django
import sys
from datetime import date

# Forcer l'encodage UTF-8 pour l'environnement Python
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'isep_backend.settings')
django.setup()

from api.models import User, Teacher, Course

print("🚀 Création de tous les cours et professeurs...\n")

# Dictionnaire des professeurs uniques avec leurs informations
# Clé: (nom_complet) -> données
# Note: Pour éviter les doublons, on utilise un compteur pour les emails
teachers_dict = {
    'Mr Tall': {'nom': 'TALL', 'prenom': 'Moussa', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'tall'},
    'Mr Niang': {'nom': 'NIANG', 'prenom': 'Amadou', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'niang'},
    'Mm Maï': {'nom': 'MAI', 'prenom': 'Aïssatou', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'mai'},
    'Mm Gaye': {'nom': 'GAYE', 'prenom': 'Fatou', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'gaye'},
    'Mr Diallo': {'nom': 'DIALLO', 'prenom': 'Ibrahima', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'diallo'},
    'Mr Diop': {'nom': 'DIOP', 'prenom': 'Ousmane', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'diop'},
    'Mr Diouf': {'nom': 'DIOUF', 'prenom': 'Aliou', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'diouf'},
    'Mr Faye': {'nom': 'FAYE', 'prenom': 'Modou', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'faye'},
    'Mr Ngom': {'nom': 'NGOM', 'prenom': 'Mamadou', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'ngom'},
    'Mr Kebe': {'nom': 'KEBE', 'prenom': 'Malick', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'kebe'},
    'Mr Sy': {'nom': 'SY', 'prenom': 'Boubacar', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'sy'},
    'Mr Tine': {'nom': 'TINE', 'prenom': 'Cheikh', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'tine'},
    'Mm Ba': {'nom': 'BA', 'prenom': 'Aïssatou', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'ba'},
    'Mr Camara': {'nom': 'CAMARA', 'prenom': 'Moussa', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'camara'},
    'Mr Samb': {'nom': 'SAMB', 'prenom': 'El Hadj', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'samb'},
    'Mr Thiam': {'nom': 'THIAM', 'prenom': 'Ibrahima', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'thiam'},
    'Mr Gueye': {'nom': 'GUEYE', 'prenom': 'Babacar', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'gueye'},
    'Mr Dia': {'nom': 'DIA', 'prenom': 'Alioune', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'dia'},
    'Mr Mbaye': {'nom': 'MBAYE', 'prenom': 'Serigne', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'mbaye'},
    'Mr Soumaré': {'nom': 'SOUMARE', 'prenom': 'Abdoul', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'soumare'},
    'Mr Der': {'nom': 'DER', 'prenom': 'Mamadou', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'der'},
    'Mr Doumbouya': {'nom': 'DOUMBOUYA', 'prenom': 'Amadou', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'doumbouya'},
    'Mr Sidibé': {'nom': 'SIDIBE', 'prenom': 'Mohamed', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'sidibe'},
    'Mr Sylla': {'nom': 'SYLLA', 'prenom': 'Mamadou', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'sylla'},
    'Mm Dia': {'nom': 'DIA', 'prenom': 'Aïssatou', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'dia.a'},
    'Mr Koundoul': {'nom': 'KOUNDOUL', 'prenom': 'Thierno', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'koundoul'},
    'Mr Diagne': {'nom': 'DIAGNE', 'prenom': 'Amadou', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'diagne'},
    'Mr Kaïta': {'nom': 'KAITA', 'prenom': 'Boubacar', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'kaita'},
    'Mr Bathily': {'nom': 'BATHILY', 'prenom': 'Modou', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'bathily'},
    'Mr Mbegue': {'nom': 'MBEGUE', 'prenom': 'Malick', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'mbegue'},
    'Mr Ba': {'nom': 'BA', 'prenom': 'Ibrahima', 'specialite': 'Automobile', 'metier': 'Automobile', 'email_suffix': 'ba.i'},
    'Mr Sadio': {'nom': 'SADIO', 'prenom': 'Mamadou', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'sadio'},
    'Mr Ndiaye': {'nom': 'NDIAYE', 'prenom': 'Ousmane', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'ndiaye'},
    'Mr Samd': {'nom': 'SAMD', 'prenom': 'El Hadj', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'samd'},
    'Mr Coulibaly': {'nom': 'COULIBALY', 'prenom': 'Mohamed', 'specialite': 'TIC', 'metier': 'TIC', 'email_suffix': 'coulibaly'},
}

# Fonction pour créer ou récupérer un professeur avec son compte User
def get_or_create_teacher(teacher_key):
    """Crée ou récupère un professeur avec son compte User."""
    teacher_info = teachers_dict[teacher_key]
    nom = teacher_info['nom']
    prenom = teacher_info['prenom']
    
    # Générer email depuis le suffixe unique
    email_suffix = teacher_info.get('email_suffix', nom.lower())
    email = f"{email_suffix}@isep.edu"
    
    # Mot de passe par défaut pour tous les enseignants
    default_password = "Teacher@ISEP2024"
    
    # Créer ou récupérer le User d'abord
    user, user_created = User.objects.get_or_create(
        email=email,
        defaults={
            'nom': nom,
            'prenom': prenom,
            'role': 'enseignant',
            'is_active': True
        }
    )
    
    # Si le User vient d'être créé, définir le mot de passe
    if user_created:
        user.set_password(default_password)
        user.save()
    
    # Créer ou récupérer le Teacher
    teacher, teacher_created = Teacher.objects.get_or_create(
        email=email,
        defaults={
            'nom': nom,
            'prenom': prenom,
            'telephone': f'+221775000000',
            'specialite': teacher_info['specialite'],
            'metier': teacher_info['metier'],
            'matieres': [],
            'date_embauche': date(2020, 9, 1),
            'user': user  # Lier le Teacher au User
        }
    )
    
    # Si le Teacher existait mais n'était pas lié au User, le lier maintenant
    if not teacher_created and teacher.user is None:
        teacher.user = user
        teacher.save()
    
    if teacher_created:
        print(f"✅ Enseignant créé: {teacher.prenom} {teacher.nom} ({teacher.specialite})")
        print(f"   📧 Email: {email} | 🔑 Mot de passe: {default_password}")
    elif user_created:
        print(f"✅ Compte User créé pour: {teacher.prenom} {teacher.nom}")
        print(f"   📧 Email: {email} | 🔑 Mot de passe: {default_password}")
    
    return teacher

# Liste complète des cours par filière
courses_data = [
    # FCA - Froid & Climatisation Automobile
    {'filiere': 'FCA', 'code': 'FCA-001', 'titre': 'Régulation', 'prof': 'Mr Tall', 'semestre': 1, 'credits': 3},
    {'filiere': 'FCA', 'code': 'FCA-002', 'titre': 'Froid Industriel', 'prof': 'Mr Niang', 'semestre': 1, 'credits': 3},
    {'filiere': 'FCA', 'code': 'FCA-003', 'titre': 'Initiative à la plomberie', 'prof': 'Mm Maï', 'semestre': 1, 'credits': 3},
    
    # EEA - Électricité Électronique Automobile
    {'filiere': 'EEA', 'code': 'EEA-001', 'titre': 'Auto école', 'prof': 'Mm Gaye', 'semestre': 1, 'credits': 3},
    {'filiere': 'EEA', 'code': 'EEA-002', 'titre': 'Injection diesel électronique', 'prof': 'Mr Diallo', 'semestre': 1, 'credits': 4},
    {'filiere': 'EEA', 'code': 'EEA-003', 'titre': 'Diagnostic des systèmes d\'injection diesel', 'prof': 'Mr Diallo', 'semestre': 1, 'credits': 4},
    {'filiere': 'EEA', 'code': 'EEA-004', 'titre': 'Programmation', 'prof': 'Mr Diop', 'semestre': 2, 'credits': 3},
    {'filiere': 'EEA', 'code': 'EEA-005', 'titre': 'Code', 'prof': 'Mm Gaye', 'semestre': 2, 'credits': 3},
    {'filiere': 'EEA', 'code': 'EEA-006', 'titre': 'Entreprenariat', 'prof': 'Mr Diouf', 'semestre': 2, 'credits': 2},
    {'filiere': 'EEA', 'code': 'EEA-007', 'titre': 'Technique de communication', 'prof': 'Mr Faye', 'semestre': 2, 'credits': 2},
    {'filiere': 'EEA', 'code': 'EEA-008', 'titre': 'Maintenance d\'injection essence', 'prof': 'Mr Diallo', 'semestre': 3, 'credits': 4},
    {'filiere': 'EEA', 'code': 'EEA-009', 'titre': 'Technologies des systèmes embarqués', 'prof': 'Mr Diallo', 'semestre': 3, 'credits': 4},
    {'filiere': 'EEA', 'code': 'EEA-010', 'titre': 'Reprogrammation', 'prof': 'Mr Ngom', 'semestre': 3, 'credits': 3},
    {'filiere': 'EEA', 'code': 'EEA-011', 'titre': 'Installation kits additionnels', 'prof': 'Mr Diallo', 'semestre': 4, 'credits': 3},
    
    # EMA - Électronique Mécanique Automobile
    {'filiere': 'EMA', 'code': 'EMA-001', 'titre': 'Code permis', 'prof': 'Mm Gaye', 'semestre': 1, 'credits': 2},
    {'filiere': 'EMA', 'code': 'EMA-002', 'titre': 'Technique de communication', 'prof': 'Mr Faye', 'semestre': 1, 'credits': 2},
    {'filiere': 'EMA', 'code': 'EMA-003', 'titre': 'Maintenance moteur thermique', 'prof': 'Mr Faye', 'semestre': 2, 'credits': 4},
    {'filiere': 'EMA', 'code': 'EMA-004', 'titre': 'Maintenance liaison au sol', 'prof': 'Mr Kebe', 'semestre': 2, 'credits': 3},
    {'filiere': 'EMA', 'code': 'EMA-005', 'titre': 'Circuit freinage', 'prof': 'Mr Faye', 'semestre': 3, 'credits': 3},
    
    # RSIOT - Réseaux et Sécurité IoT
    {'filiere': 'RSIOT', 'code': 'RSIOT-001', 'titre': 'Langage C', 'prof': 'Mr Sy', 'semestre': 1, 'credits': 4},
    {'filiere': 'RSIOT', 'code': 'RSIOT-002', 'titre': 'Programmation HTML', 'prof': 'Mr Sy', 'semestre': 1, 'credits': 3},
    {'filiere': 'RSIOT', 'code': 'RSIOT-003', 'titre': 'L\'adressage IPV4', 'prof': 'Mr Faye', 'semestre': 1, 'credits': 3},
    {'filiere': 'RSIOT', 'code': 'RSIOT-004', 'titre': 'Merise', 'prof': 'Mr Tine', 'semestre': 2, 'credits': 3},
    {'filiere': 'RSIOT', 'code': 'RSIOT-005', 'titre': 'Algorithme', 'prof': 'Mm Ba', 'semestre': 2, 'credits': 4},
    {'filiere': 'RSIOT', 'code': 'RSIOT-006', 'titre': 'Réseau', 'prof': 'Mr Sy', 'semestre': 2, 'credits': 4},
    {'filiere': 'RSIOT', 'code': 'RSIOT-007', 'titre': 'Développement Web', 'prof': 'Mr Sy', 'semestre': 3, 'credits': 4},
    {'filiere': 'RSIOT', 'code': 'RSIOT-008', 'titre': 'Powershell', 'prof': 'Mr Camara', 'semestre': 3, 'credits': 3},
    {'filiere': 'RSIOT', 'code': 'RSIOT-009', 'titre': 'Réseau informatique', 'prof': 'Mr Sy', 'semestre': 3, 'credits': 4},
    {'filiere': 'RSIOT', 'code': 'RSIOT-010', 'titre': 'Câblage réseau', 'prof': 'Mr Samb', 'semestre': 4, 'credits': 3},
    {'filiere': 'RSIOT', 'code': 'RSIOT-011', 'titre': 'Linux', 'prof': 'Mr Thiam', 'semestre': 4, 'credits': 4},
    
    # DBE - Développement et Base de Données
    {'filiere': 'DBE', 'code': 'DBE-001', 'titre': 'Algorithme', 'prof': 'Mr Tine', 'semestre': 1, 'credits': 4},
    {'filiere': 'DBE', 'code': 'DBE-002', 'titre': 'Langage C', 'prof': 'Mr Tall', 'semestre': 1, 'credits': 4},
    {'filiere': 'DBE', 'code': 'DBE-003', 'titre': 'Réseau', 'prof': 'Mr Gueye', 'semestre': 1, 'credits': 3},
    {'filiere': 'DBE', 'code': 'DBE-004', 'titre': 'Mérise', 'prof': 'Mr Tine', 'semestre': 2, 'credits': 3},
    {'filiere': 'DBE', 'code': 'DBE-005', 'titre': 'Subnetting', 'prof': 'Mr Dia', 'semestre': 2, 'credits': 3},
    {'filiere': 'DBE', 'code': 'DBE-006', 'titre': 'Dev Web', 'prof': 'Mr Tine', 'semestre': 2, 'credits': 4},
    {'filiere': 'DBE', 'code': 'DBE-007', 'titre': 'HTML / CSS', 'prof': 'Mr Sy', 'semestre': 3, 'credits': 3},
    {'filiere': 'DBE', 'code': 'DBE-008', 'titre': 'Lunix', 'prof': 'Mr Mbaye', 'semestre': 3, 'credits': 4},
    {'filiere': 'DBE', 'code': 'DBE-009', 'titre': 'VLSM', 'prof': 'Mr Sy', 'semestre': 3, 'credits': 3},
    {'filiere': 'DBE', 'code': 'DBE-010', 'titre': 'Java', 'prof': 'Mr Mbaye', 'semestre': 3, 'credits': 4},
    {'filiere': 'DBE', 'code': 'DBE-011', 'titre': 'GitHub', 'prof': 'Mr Soumaré', 'semestre': 4, 'credits': 2},
    {'filiere': 'DBE', 'code': 'DBE-012', 'titre': 'Programmation Java', 'prof': 'Mr Mbaye', 'semestre': 4, 'credits': 4},
    {'filiere': 'DBE', 'code': 'DBE-013', 'titre': 'Framework', 'prof': 'Mr Der', 'semestre': 4, 'credits': 4},
    {'filiere': 'DBE', 'code': 'DBE-014', 'titre': 'Réalisation de projets', 'prof': 'Mr Doumbouya', 'semestre': 4, 'credits': 3},
    {'filiere': 'DBE', 'code': 'DBE-015', 'titre': 'État Finance', 'prof': 'Mr Doumbouya', 'semestre': 4, 'credits': 2},
    {'filiere': 'DBE', 'code': 'DBE-016', 'titre': 'Installation Angular', 'prof': 'Mr Sidibé', 'semestre': 4, 'credits': 3},
    
    # ABD - Administration de Base de Données
    {'filiere': 'ABD', 'code': 'ABD-001', 'titre': 'Windows Server Avancé', 'prof': 'Mr Camara', 'semestre': 1, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-002', 'titre': 'Linux Shell', 'prof': 'Mr Thiam', 'semestre': 1, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-003', 'titre': 'Projet Transversal', 'prof': 'Mr Sylla', 'semestre': 1, 'credits': 3},
    {'filiere': 'ABD', 'code': 'ABD-004', 'titre': 'ASP.Net', 'prof': 'Mr Diallo', 'semestre': 1, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-005', 'titre': 'MySQL Dev', 'prof': 'Mr Sylla', 'semestre': 2, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-006', 'titre': 'MySQL Admin', 'prof': 'Mr Sylla', 'semestre': 2, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-007', 'titre': 'Oracle', 'prof': 'Mr Gueye', 'semestre': 2, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-008', 'titre': 'Modèle relationnel', 'prof': 'Mr Sylla', 'semestre': 2, 'credits': 3},
    {'filiere': 'ABD', 'code': 'ABD-009', 'titre': 'UML', 'prof': 'Mr Diallo', 'semestre': 3, 'credits': 3},
    {'filiere': 'ABD', 'code': 'ABD-010', 'titre': 'Linux Server', 'prof': 'Mr Sy', 'semestre': 3, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-011', 'titre': 'Langage C#', 'prof': 'Mr Diallo', 'semestre': 3, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-012', 'titre': 'HTML/CSS', 'prof': 'Mm Dia', 'semestre': 3, 'credits': 3},
    {'filiere': 'ABD', 'code': 'ABD-013', 'titre': 'Langage SQL', 'prof': 'Mr Koundoul', 'semestre': 3, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-014', 'titre': 'Algorithme', 'prof': 'Mr Sylla', 'semestre': 3, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-015', 'titre': 'Mérise', 'prof': 'Mr Koundoul', 'semestre': 4, 'credits': 3},
    {'filiere': 'ABD', 'code': 'ABD-016', 'titre': 'PostgreSQL', 'prof': 'Mr Sylla', 'semestre': 4, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-017', 'titre': 'Business Plan', 'prof': 'Mr Diagne', 'semestre': 4, 'credits': 2},
    {'filiere': 'ABD', 'code': 'ABD-018', 'titre': 'Powershell', 'prof': 'Mr Camara', 'semestre': 4, 'credits': 3},
    {'filiere': 'ABD', 'code': 'ABD-019', 'titre': 'Django', 'prof': 'Mr Diallo', 'semestre': 4, 'credits': 4},
    {'filiere': 'ABD', 'code': 'ABD-020', 'titre': 'Python', 'prof': 'Mr Diallo', 'semestre': 4, 'credits': 4},
    
    # CPA - Carrosserie & Peinture Automobile
    {'filiere': 'CPA', 'code': 'CPA-001', 'titre': 'Colorimétrie', 'prof': 'Mr Kaïta', 'semestre': 1, 'credits': 3},
    {'filiere': 'CPA', 'code': 'CPA-002', 'titre': 'Installation des éléments de la carrosserie', 'prof': 'Mr Bathily', 'semestre': 2, 'credits': 4},
    {'filiere': 'CPA', 'code': 'CPA-003', 'titre': 'Ponçage, masticage et réglage pistolet', 'prof': 'Mr Mbegue', 'semestre': 2, 'credits': 4},
    {'filiere': 'CPA', 'code': 'CPA-004', 'titre': 'Gabarit et conception', 'prof': 'Mr Ba', 'semestre': 3, 'credits': 3},
    {'filiere': 'CPA', 'code': 'CPA-005', 'titre': 'Soudage', 'prof': 'Mr Diop', 'semestre': 3, 'credits': 3},
    
    # ASSC - Administration Système et Sécurité
    {'filiere': 'ASSC', 'code': 'ASSC-001', 'titre': 'CCNA', 'prof': 'Mr Sadio', 'semestre': 1, 'credits': 5},
    {'filiere': 'ASSC', 'code': 'ASSC-002', 'titre': 'Windows Server', 'prof': 'Mr Camara', 'semestre': 1, 'credits': 4},
    {'filiere': 'ASSC', 'code': 'ASSC-003', 'titre': 'Python', 'prof': 'Mr Gueye', 'semestre': 2, 'credits': 4},
    {'filiere': 'ASSC', 'code': 'ASSC-004', 'titre': 'CyberObs', 'prof': 'Mr Ndiaye', 'semestre': 2, 'credits': 3},
    {'filiere': 'ASSC', 'code': 'ASSC-005', 'titre': 'NextCloud', 'prof': 'Mr Samd', 'semestre': 3, 'credits': 3},
    {'filiere': 'ASSC', 'code': 'ASSC-006', 'titre': 'AWS', 'prof': 'Mr Coulibaly', 'semestre': 3, 'credits': 4},
    {'filiere': 'ASSC', 'code': 'ASSC-007', 'titre': 'Cybersécurité', 'prof': 'Mr Gueye', 'semestre': 4, 'credits': 4},
]

print("📚 Création des enseignants...")
# Créer tous les enseignants uniques
teachers_cache = {}
for course_data in courses_data:
    prof_key = course_data['prof']
    if prof_key not in teachers_cache:
        teachers_cache[prof_key] = get_or_create_teacher(prof_key)

print(f"\n📖 Création des cours...")
# Créer tous les cours
courses_created = 0
courses_updated = 0

for course_data in courses_data:
    prof_key = course_data['prof']
    teacher = teachers_cache[prof_key]
    
    # Générer une description
    description = f"Cours de {course_data['titre']} pour la filière {course_data['filiere']}"
    
    course, created = Course.objects.get_or_create(
        code=course_data['code'],
        defaults={
            'titre': course_data['titre'],
            'description': description,
            'credits': course_data['credits'],
            'semestre': course_data['semestre'],
            'filiere': course_data['filiere'],
            'enseignant': teacher
        }
    )
    
    if created:
        courses_created += 1
        print(f"✅ Cours créé: {course.code} - {course.titre} ({course.filiere}) - {teacher.prenom} {teacher.nom}")
    else:
        # Mettre à jour l'enseignant si nécessaire
        if course.enseignant != teacher:
            course.enseignant = teacher
            course.save()
            courses_updated += 1
            print(f"🔄 Cours mis à jour: {course.code} - Enseignant: {teacher.prenom} {teacher.nom}")

print(f"\n📊 Résumé:")
print(f"   • {len(teachers_cache)} enseignants uniques créés")
print(f"   • {User.objects.filter(role='enseignant').count()} comptes User 'enseignant' créés")
print(f"   • {courses_created} nouveaux cours créés")
print(f"   • {courses_updated} cours mis à jour")
print(f"   • Total: {Course.objects.count()} cours dans la base de données")
print(f"\n🔐 Informations de connexion:")
print(f"   • Email: [email_du_professeur]@isep.edu")
print(f"   • Mot de passe par défaut: Teacher@ISEP2024")
print(f"   • Rôle: Enseignant")
print(f"\n⚠️  IMPORTANT: Les enseignants doivent changer leur mot de passe à la première connexion!")
print(f"\n🎉 Création terminée avec succès!")

