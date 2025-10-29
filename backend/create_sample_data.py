"""
Script to populate the database with sample data for testing.
Run with: python manage.py shell < create_sample_data.py
"""

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'isep_backend.settings')
django.setup()

from api.models import User, Student, Teacher, Course, AcademicRecord, Enrollment, Payment
from datetime import date, datetime

print("🚀 Création des données de test...")

# Create admin user
admin, created = User.objects.get_or_create(
    email='admin@isep.edu',
    defaults={
        'nom': 'Admin',
        'prenom': 'Système',
        'role': 'admin'
    }
)
if created:
    admin.set_password('admin123')
    admin.save()
    print("✅ Admin créé: admin@isep.edu / admin123")
else:
    print("ℹ️  Admin existe déjà")

# Create teachers
teachers_data = [
    {
        'nom': 'KANE',
        'prenom': 'Ibrahim',
        'email': 'ibrahim.kane@isep.edu',
        'telephone': '+221775000001',
        'specialite': 'Mécanique Automobile',
        'matieres': ['Mécanique générale', 'Thermodynamique'],
        'salaire': 650000,
        'date_embauche': date(2020, 9, 1)
    },
    {
        'nom': 'FALL',
        'prenom': 'Aïssatou',
        'email': 'aissatou.fall@isep.edu',
        'telephone': '+221775000002',
        'specialite': 'Informatique',
        'matieres': ['Programmation', 'Base de données'],
        'salaire': 720000,
        'date_embauche': date(2019, 3, 15)
    },
    {
        'nom': 'SECK',
        'prenom': 'Moussa',
        'email': 'moussa.seck@isep.edu',
        'telephone': '+221775000003',
        'specialite': 'Électronique',
        'matieres': ['Électronique', 'Systèmes embarqués'],
        'salaire': 680000,
        'date_embauche': date(2021, 1, 10)
    }
]

teachers = []
for data in teachers_data:
    teacher, created = Teacher.objects.get_or_create(
        email=data['email'],
        defaults=data
    )
    teachers.append(teacher)
    if created:
        print(f"✅ Enseignant créé: {teacher.prenom} {teacher.nom}")

# Create courses
courses_data = [
    {'code': 'BTS-EMA101', 'titre': 'Mécanique générale', 'description': 'Bases de la mécanique appliquée', 'credits': 5, 'semestre': 1, 'filiere': 'EMA', 'enseignant': teachers[0]},
    {'code': 'BTS-EMA102', 'titre': 'Thermodynamique', 'description': 'Principes de la thermodynamique', 'credits': 4, 'semestre': 1, 'filiere': 'EMA', 'enseignant': teachers[0]},
    {'code': 'BTS-ABD101', 'titre': 'Introduction aux Bases de Données', 'description': 'Concepts fondamentaux des SGBD', 'credits': 5, 'semestre': 1, 'filiere': 'ABD', 'enseignant': teachers[1]},
    {'code': 'BTS-ABD102', 'titre': 'Algorithmique et Programmation', 'description': 'Bases de la programmation structurée', 'credits': 6, 'semestre': 1, 'filiere': 'ABD', 'enseignant': teachers[1]},
    {'code': 'BTS-EEA101', 'titre': 'Électricité de Base', 'description': 'Circuits électriques fondamentaux', 'credits': 5, 'semestre': 1, 'filiere': 'EEA', 'enseignant': teachers[2]},
    {'code': 'BTS-EMA201', 'titre': 'Systèmes Électroniques Automobiles', 'description': 'Diagnostic et réparation', 'credits': 6, 'semestre': 3, 'filiere': 'EMA', 'enseignant': teachers[0]},
]

courses = []
for data in courses_data:
    course, created = Course.objects.get_or_create(
        code=data['code'],
        defaults=data
    )
    courses.append(course)
    if created:
        print(f"✅ Cours créé: {course.code} - {course.titre}")

# Create students
students_data = [
    {'nom': 'DIOP', 'prenom': 'Amadou', 'email': 'amadou.diop@isep.edu', 'telephone': '+221770000001', 'filiere': 'EMA', 'niveau': 'BTS2', 'genre_etudiant': 'Licence', 'date_naissance': date(2002, 3, 15), 'adresse': 'Dakar, Sénégal', 'statut_inscription': 'inscrit'},
    {'nom': 'NDIAYE', 'prenom': 'Fatou', 'email': 'fatou.ndiaye@isep.edu', 'telephone': '+221770000002', 'filiere': 'ABD', 'niveau': 'BTS1', 'genre_etudiant': 'Licence', 'date_naissance': date(2003, 7, 22), 'adresse': 'Thiès, Sénégal', 'statut_inscription': 'inscrit'},
    {'nom': 'SALL', 'prenom': 'Moussa', 'email': 'moussa.sall@isep.edu', 'telephone': '+221770000003', 'filiere': 'EEA', 'niveau': 'BTS2', 'genre_etudiant': 'Licence', 'date_naissance': date(2001, 11, 8), 'adresse': 'Saint-Louis, Sénégal', 'statut_inscription': 'inscrit'},
    {'nom': 'BA', 'prenom': 'Aïssatou', 'email': 'aissatou.ba@isep.edu', 'telephone': '+221770000004', 'filiere': 'ABD', 'niveau': 'BTS1', 'genre_etudiant': 'Licence', 'date_naissance': date(2003, 5, 20), 'adresse': 'Dakar, Sénégal', 'statut_inscription': 'inscrit'},
    {'nom': 'THIAM', 'prenom': 'Ibrahima', 'email': 'ibrahima.thiam@isep.edu', 'telephone': '+221770000005', 'filiere': 'EMA', 'niveau': 'BTS1', 'genre_etudiant': 'Licence', 'date_naissance': date(2003, 9, 12), 'adresse': 'Mbour, Sénégal', 'statut_inscription': 'inscrit'},
]

students = []
for data in students_data:
    student, created = Student.objects.get_or_create(
        email=data['email'],
        defaults=data
    )
    students.append(student)
    if created:
        print(f"✅ Étudiant créé: {student.matricule} - {student.prenom} {student.nom}")

# Create enrollments
print("\n📋 Création des inscriptions...")
for student in students:
    enrollment, created = Enrollment.objects.get_or_create(
        student=student,
        annee_academique='2024-2025',
        defaults={
            'date_inscription': date(2024, 9, 1),
            'montant_total': 500000,
            'montant_paye': 0,
            'statut_paiement': 'non_payé'
        }
    )
    if created:
        print(f"✅ Inscription créée: {student.matricule}")

# Create academic records
print("\n📝 Création des notes...")
records_data = [
    {'student': students[0], 'course': courses[0], 'note': 16.0, 'annee_academique': '2023-2024', 'semestre': 1},
    {'student': students[0], 'course': courses[1], 'note': 14.5, 'annee_academique': '2023-2024', 'semestre': 1},
    {'student': students[0], 'course': courses[5], 'note': 15.0, 'annee_academique': '2024-2025', 'semestre': 3},
    {'student': students[1], 'course': courses[2], 'note': 17.0, 'annee_academique': '2024-2025', 'semestre': 1},
    {'student': students[1], 'course': courses[3], 'note': 15.5, 'annee_academique': '2024-2025', 'semestre': 1},
    {'student': students[2], 'course': courses[4], 'note': 14.8, 'annee_academique': '2024-2025', 'semestre': 1},
    {'student': students[3], 'course': courses[2], 'note': 16.5, 'annee_academique': '2024-2025', 'semestre': 1},
    {'student': students[4], 'course': courses[0], 'note': 13.0, 'annee_academique': '2024-2025', 'semestre': 1},
]

for data in records_data:
    record, created = AcademicRecord.objects.get_or_create(
        student=data['student'],
        course=data['course'],
        annee_academique=data['annee_academique'],
        defaults={
            'note': data['note'],
            'semestre': data['semestre']
        }
    )
    if created:
        print(f"✅ Note créée: {data['student'].matricule} - {data['course'].code} - {data['note']}/20")

# Create payments
print("\n💰 Création des paiements...")
payments_data = [
    {'student': students[0], 'montant': 500000, 'date_paiement': datetime(2024, 9, 10), 'mode_paiement': 'Virement bancaire', 'statut': 'confirmé', 'description': 'Frais de scolarité annuels'},
    {'student': students[1], 'montant': 300000, 'date_paiement': datetime(2024, 9, 12), 'mode_paiement': 'Carte de crédit', 'statut': 'confirmé', 'description': 'Première tranche'},
    {'student': students[2], 'montant': 150000, 'date_paiement': datetime(2024, 10, 5), 'mode_paiement': 'Wave', 'statut': 'en_attente', 'description': 'Paiement partiel'},
]

for data in payments_data:
    enrollment = Enrollment.objects.filter(student=data['student'], annee_academique='2024-2025').first()
    payment, created = Payment.objects.get_or_create(
        student=data['student'],
        enrollment=enrollment,
        montant=data['montant'],
        date_paiement=data['date_paiement'],
        defaults={
            'mode_paiement': data['mode_paiement'],
            'statut': data['statut'],
            'description': data['description']
        }
    )
    if created:
        print(f"✅ Paiement créé: {payment.reference} - {data['montant']} CFA")

print("\n🎉 Base de données peuplée avec succès!")
print("\n📊 Résumé:")
print(f"   • {User.objects.count()} utilisateurs")
print(f"   • {Teacher.objects.count()} enseignants")
print(f"   • {Student.objects.count()} étudiants")
print(f"   • {Course.objects.count()} cours")
print(f"   • {AcademicRecord.objects.count()} notes")
print(f"   • {Enrollment.objects.count()} inscriptions")
print(f"   • {Payment.objects.count()} paiements")
print("\n🔐 Connexion admin: admin@isep.edu / admin123")

