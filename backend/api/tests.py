from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from .models import User, Student, Teacher, Course


class AuthenticationTests(APITestCase):
    """Tests for authentication endpoints."""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@isep.edu',
            password='testpass123',
            nom='Test',
            prenom='User',
            role='admin'
        )
    
    def test_login_success(self):
        """Test successful login."""
        url = reverse('login')
        data = {
            'email': 'test@isep.edu',
            'password': 'testpass123'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
    
    def test_login_invalid_credentials(self):
        """Test login with invalid credentials."""
        url = reverse('login')
        data = {
            'email': 'test@isep.edu',
            'password': 'wrongpassword'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    def test_me_endpoint(self):
        """Test current user endpoint."""
        self.client.force_authenticate(user=self.user)
        url = reverse('me')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'test@isep.edu')


class StudentTests(APITestCase):
    """Tests for Student model and endpoints."""
    
    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_user(
            email='admin@isep.edu',
            password='admin123',
            nom='Admin',
            prenom='User',
            role='admin'
        )
        self.client.force_authenticate(user=self.admin_user)
        
        self.student_data = {
            'nom': 'DIOP',
            'prenom': 'Amadou',
            'email': 'amadou@isep.edu',
            'telephone': '+221770000001',
            'filiere': 'EMA',
            'niveau': 'BTS2',
            'genre_etudiant': 'Licence',
            'date_naissance': '2002-03-15',
            'adresse': 'Dakar, Sénégal',
            'statut_inscription': 'inscrit'
        }
    
    def test_create_student(self):
        """Test creating a student."""
        url = reverse('student-list')
        response = self.client.post(url, self.student_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('matricule', response.data)
        self.assertTrue(response.data['matricule'].startswith('ISEP'))
    
    def test_list_students(self):
        """Test listing students."""
        Student.objects.create(**self.student_data)
        url = reverse('student-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreater(len(response.data['results']), 0)
    
    def test_student_matricule_auto_generation(self):
        """Test that matricule is auto-generated."""
        student = Student.objects.create(**self.student_data)
        self.assertIsNotNone(student.matricule)
        self.assertTrue(student.matricule.startswith('ISEP'))


class CourseTests(APITestCase):
    """Tests for Course model."""
    
    def setUp(self):
        self.client = APIClient()
        self.admin_user = User.objects.create_user(
            email='admin@isep.edu',
            password='admin123',
            nom='Admin',
            prenom='User',
            role='admin'
        )
        self.client.force_authenticate(user=self.admin_user)
        
        self.teacher = Teacher.objects.create(
            nom='KANE',
            prenom='Ibrahim',
            email='ibrahim@isep.edu',
            telephone='+221775000001',
            specialite='Mécanique',
            matieres=['Mécanique'],
            date_embauche='2020-01-01'
        )
    
    def test_create_course(self):
        """Test creating a course."""
        url = reverse('course-list')
        data = {
            'code': 'BTS-EMA101',
            'titre': 'Mécanique générale',
            'credits': 5,
            'semestre': 1,
            'filiere': 'EMA',
            'enseignant': str(self.teacher.id)
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['code'], 'BTS-EMA101')


class AcademicRecordTests(TestCase):
    """Tests for Academic Record model."""
    
    def setUp(self):
        self.student = Student.objects.create(
            nom='DIOP',
            prenom='Amadou',
            email='amadou@isep.edu',
            telephone='+221770000001',
            filiere='EMA',
            niveau='BTS2',
            genre_etudiant='Licence',
            date_naissance='2002-03-15',
            adresse='Dakar',
            statut_inscription='inscrit'
        )
        
        self.teacher = Teacher.objects.create(
            nom='KANE',
            prenom='Ibrahim',
            email='ibrahim@isep.edu',
            telephone='+221775000001',
            specialite='Mécanique',
            matieres=['Mécanique'],
            date_embauche='2020-01-01'
        )
        
        self.course = Course.objects.create(
            code='BTS-EMA101',
            titre='Mécanique générale',
            credits=5,
            semestre=1,
            filiere='EMA',
            enseignant=self.teacher
        )
    
    def test_auto_validation_passed(self):
        """Test that note >= 14 is auto-validated."""
        from .models import AcademicRecord
        record = AcademicRecord.objects.create(
            student=self.student,
            course=self.course,
            annee_academique='2024-2025',
            semestre=1,
            note=15.5
        )
        self.assertEqual(record.statut_validation, 'validé')
    
    def test_auto_validation_failed(self):
        """Test that note < 14 is not validated."""
        from .models import AcademicRecord
        record = AcademicRecord.objects.create(
            student=self.student,
            course=self.course,
            annee_academique='2024-2025',
            semestre=1,
            note=12.0
        )
        self.assertEqual(record.statut_validation, 'non_validé')
    
    def test_student_average_update(self):
        """Test that student average is updated when grades are added."""
        from .models import AcademicRecord
        
        # Create first record
        AcademicRecord.objects.create(
            student=self.student,
            course=self.course,
            annee_academique='2024-2025',
            semestre=1,
            note=15.0
        )
        
        # Refresh student from database
        self.student.refresh_from_db()
        self.assertEqual(float(self.student.moyenne_generale), 15.0)


class PaymentTests(TestCase):
    """Tests for Payment model."""
    
    def setUp(self):
        self.student = Student.objects.create(
            nom='DIOP',
            prenom='Amadou',
            email='amadou@isep.edu',
            telephone='+221770000001',
            filiere='EMA',
            niveau='BTS2',
            genre_etudiant='Licence',
            date_naissance='2002-03-15',
            adresse='Dakar',
            statut_inscription='inscrit'
        )
        
        from .models import Enrollment
        self.enrollment = Enrollment.objects.create(
            student=self.student,
            annee_academique='2024-2025',
            date_inscription='2024-09-01',
            montant_total=500000
        )
    
    def test_payment_reference_generation(self):
        """Test that payment reference is auto-generated."""
        from .models import Payment
        payment = Payment.objects.create(
            student=self.student,
            enrollment=self.enrollment,
            montant=250000,
            date_paiement='2024-09-10',
            mode_paiement='Virement',
            statut='confirmé',
            description='Premier paiement'
        )
        self.assertIsNotNone(payment.reference)
        self.assertTrue(payment.reference.startswith('PAY-'))
    
    def test_enrollment_status_update(self):
        """Test that enrollment status is updated after payment."""
        from .models import Payment
        Payment.objects.create(
            student=self.student,
            enrollment=self.enrollment,
            montant=500000,
            date_paiement='2024-09-10',
            mode_paiement='Virement',
            statut='confirmé',
            description='Paiement complet'
        )
        
        # Refresh enrollment from database
        self.enrollment.refresh_from_db()
        self.assertEqual(self.enrollment.statut_paiement, 'payé')
        self.assertEqual(float(self.enrollment.montant_paye), 500000.0)

