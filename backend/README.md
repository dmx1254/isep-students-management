# ISEP SGE Backend API

Backend Django REST API pour le Système de Gestion d'École (SGE) de l'ISEP.

## 🚀 Technologies

- **Django 4.2.7** - Framework web Python
- **Django REST Framework 3.14.0** - API REST
- **Simple JWT** - Authentification JWT
- **PostgreSQL/SQLite** - Base de données
- **django-cors-headers** - Gestion CORS pour le frontend React

## 📋 Prérequis

- Python 3.9+
- pip
- virtualenv (recommandé)

## ⚙️ Installation

### 1. Créer un environnement virtuel

```bash
cd backend
python -m venv venv
```

### 2. Activer l'environnement virtuel

**Windows PowerShell:**
```bash
.\venv\Scripts\Activate.ps1
```

**Windows Git Bash:**
```bash
source venv/Scripts/activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Mettre à jour pip et installer setuptools

```bash
python -m pip install --upgrade pip
pip install setuptools
```

### 4. Installer les dépendances

```bash
pip install -r requirements.txt
```

### 5. Configuration (Optionnel)

Le fichier `.env` existe déjà avec une configuration par défaut.
Vous pouvez le modifier si nécessaire :

```env
SECRET_KEY=votre-cle-secrete-ici
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DB_ENGINE=django.db.backends.sqlite3
DB_NAME=db.sqlite3

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# JWT
JWT_ACCESS_TOKEN_LIFETIME=60
JWT_REFRESH_TOKEN_LIFETIME=1440
```

### 6. Migrations de la base de données

```bash
python manage.py makemigrations
python manage.py migrate
```

### 7. Créer un super utilisateur

```bash
python manage.py createsuperuser
```

### 8. Lancer le serveur

```bash
python manage.py runserver
```

Le serveur sera accessible sur `http://localhost:8000`

---

### 🚀 Installation Rapide (Git Bash - une ligne)

```bash
cd backend && python -m venv venv && source venv/Scripts/activate && python -m pip install --upgrade pip && pip install setuptools && pip install -r requirements.txt && python manage.py makemigrations && python manage.py migrate
```

## 📚 Structure de l'API

### Authentication

- `POST /api/auth/login/` - Connexion
- `POST /api/auth/register/` - Inscription
- `POST /api/auth/logout/` - Déconnexion
- `GET /api/auth/me/` - Utilisateur actuel
- `POST /api/auth/token/refresh/` - Rafraîchir le token

### Endpoints principaux

- `/api/students/` - Gestion des étudiants
- `/api/teachers/` - Gestion des enseignants
- `/api/courses/` - Gestion des cours
- `/api/academic-records/` - Gestion des notes
- `/api/enrollments/` - Gestion des inscriptions
- `/api/payments/` - Gestion des paiements
- `/api/diplomas/` - Gestion des diplômes
- `/api/notifications/` - Gestion des notifications
- `/api/dashboard/stats/` - Statistiques du tableau de bord

### Endpoints spéciaux

#### Étudiants
- `GET /api/students/export_csv/` - Exporter en CSV
- `GET /api/students/export_excel/` - Exporter en Excel
- `GET /api/students/{id}/academic_records/` - Notes d'un étudiant
- `GET /api/students/{id}/payments/` - Paiements d'un étudiant

#### Diplômes
- `GET /api/diplomas/{id}/eligible_students/` - Étudiants éligibles
- `POST /api/diplomas/{id}/generate_certificate/` - Générer certificat PDF

#### Notifications
- `PATCH /api/notifications/{id}/mark_read/` - Marquer comme lu
- `PATCH /api/notifications/mark_all_read/` - Tout marquer comme lu

## 🔑 Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification.

### Obtenir un token

```bash
POST /api/auth/login/
{
  "email": "user@example.com",
  "password": "password123",
  "role": "admin"  # optionnel
}
```

### Utiliser le token

Ajouter le header Authorization à toutes les requêtes :

```
Authorization: Bearer <votre_access_token>
```

## 👥 Rôles et Permissions

### Rôles disponibles :
- **admin** - Accès complet
- **enseignant** - Gestion des cours et notes
- **compta** - Gestion financière
- **etudiant** - Accès limité aux propres données

### Permissions par endpoint :
- **Students** : Admin uniquement
- **Teachers** : Admin uniquement
- **Courses** : Admin uniquement
- **Academic Records** : Admin et Enseignants
- **Payments** : Admin et Compta
- **Enrollments** : Admin uniquement
- **Diplomas** : Admin uniquement
- **Notifications** : Tous (filtré par utilisateur)

## 📊 Modèles de données

### User
Utilisateur du système avec authentification.

### Student
Étudiant avec informations personnelles et académiques.
- Auto-génération du matricule (ISEP2025-XXX)
- Calcul automatique de la moyenne générale

### Teacher
Enseignant avec spécialité et matières.

### Course
Cours avec code, crédits, semestre et filière.

### AcademicRecord
Note d'un étudiant pour un cours.
- Validation automatique si note ≥ 14
- Création automatique de notification

### Enrollment
Inscription d'un étudiant pour une année académique.

### Payment
Paiement effectué par un étudiant.
- Auto-génération de la référence (PAY-YYYYMMDD-XXX)
- Mise à jour automatique du statut de l'inscription

### Diploma
Diplôme avec cours requis.
- Vérification d'éligibilité des étudiants

### Notification
Notification envoyée aux utilisateurs.

## 🔧 Commandes utiles

```bash
# Créer des migrations
python manage.py makemigrations

# Appliquer les migrations
python manage.py migrate

# Créer un super utilisateur
python manage.py createsuperuser

# Collecter les fichiers statiques
python manage.py collectstatic

# Lancer les tests
python manage.py test

# Accéder au shell Django
python manage.py shell
```

## 📝 Variables d'environnement

| Variable | Description | Défaut |
|----------|-------------|--------|
| SECRET_KEY | Clé secrète Django | - |
| DEBUG | Mode debug | True |
| ALLOWED_HOSTS | Hôtes autorisés | localhost,127.0.0.1 |
| DB_ENGINE | Moteur de base de données | sqlite3 |
| DB_NAME | Nom de la base de données | db.sqlite3 |
| CORS_ALLOWED_ORIGINS | Origins CORS autorisées | http://localhost:5173 |
| JWT_ACCESS_TOKEN_LIFETIME | Durée du token d'accès (minutes) | 60 |
| JWT_REFRESH_TOKEN_LIFETIME | Durée du token de rafraîchissement (minutes) | 1440 |

## 🌐 CORS

Le backend est configuré pour accepter les requêtes du frontend React. Les origins autorisées sont définies dans la variable `CORS_ALLOWED_ORIGINS`.

## 📦 Dépendances principales

- **Django** - Framework web
- **djangorestframework** - API REST
- **djangorestframework-simplejwt** - JWT auth
- **django-cors-headers** - CORS
- **Pillow** - Gestion des images
- **openpyxl** - Export Excel
- **reportlab** - Génération de PDF
- **python-decouple** - Variables d'environnement
- **django-filter** - Filtrage des données

## 🐛 Debugging

### Accéder à l'admin Django

1. Créer un superuser : `python manage.py createsuperuser`
2. Accéder à : `http://localhost:8000/admin/`

### Logs

Les logs sont affichés dans la console lors du développement (DEBUG=True).

## 📄 License

Ce projet est développé pour l'ISEP (Institut Supérieur d'Enseignement Professionnel).

## 👨‍💻 Support

Pour toute question ou problème, contactez l'équipe de développement.

