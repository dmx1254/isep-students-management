# 📁 Structure du Projet Backend

```
backend/
│
├── 📁 isep_backend/              # Configuration principale Django
│   ├── __init__.py
│   ├── settings.py               # ⚙️ Configuration (DB, JWT, CORS, etc.)
│   ├── urls.py                   # 🌐 URLs principales
│   ├── wsgi.py                   # Production WSGI
│   └── asgi.py                   # Production ASGI
│
├── 📁 api/                       # Application principale
│   ├── migrations/               # Migrations de base de données
│   ├── __init__.py
│   ├── models.py                 # 📊 9 modèles (User, Student, Teacher, etc.)
│   ├── serializers.py            # 🔄 Serializers DRF
│   ├── views.py                  # 👁️ Views et ViewSets
│   ├── urls.py                   # 🔗 URLs de l'API
│   ├── permissions.py            # 🔐 Permissions personnalisées
│   ├── signals.py                # 📡 Signaux automatiques
│   ├── admin.py                  # 🛠️ Interface admin Django
│   └── tests.py                  # 🧪 Tests unitaires
│
├── manage.py                     # 🔧 Commandes Django
├── requirements.txt              # 📦 Dépendances Python
├── .env                          # 🔒 Variables d'environnement
├── .gitignore                    # 🚫 Fichiers ignorés par Git
│
├── 📄 README.md                  # Documentation complète
├── 📄 INSTALLATION.md            # Guide d'installation détaillé
├── 📄 QUICK_START.txt            # Démarrage rapide
├── 📄 PROJECT_STRUCTURE.md       # Ce fichier
└── 📄 create_sample_data.py      # Script de données de test
```

---

## 🎯 Modèles Créés (9 modèles)

### 1. **User** 👤
Modèle d'utilisateur personnalisé avec authentification
- Champs: email, nom, prenom, role, avatar, password
- Rôles: admin, enseignant, compta, etudiant
- Manager personnalisé pour création d'utilisateurs

### 2. **Student** 👨‍🎓
Étudiant avec informations académiques
- Auto-génération du matricule (ISEP2025-XXX)
- Calcul automatique de la moyenne générale
- 10 filières disponibles (EMA, ABD, etc.)
- Relation OneToOne avec User (optionnel)

### 3. **Teacher** 👨‍🏫
Enseignant avec spécialités
- Champs: nom, prenom, email, specialite, matieres[], salaire
- Relation OneToOne avec User (optionnel)
- Liste de matières en JSON

### 4. **Course** 📚
Cours avec crédits et filière
- Code unique (BTS-EMA101)
- Relation avec Teacher (enseignant)
- Filière et semestre

### 5. **AcademicRecord** 📝
Note d'un étudiant pour un cours
- Validation automatique (note ≥ 14)
- Mise à jour automatique de la moyenne de l'étudiant
- Création automatique de notification
- Contrainte unique: student + course + année

### 6. **Enrollment** 📋
Inscription d'un étudiant
- Statut de paiement (payé/partiel/non_payé)
- Montant total et montant payé
- Calcul du solde restant
- Contrainte unique: student + année

### 7. **Payment** 💰
Paiement effectué
- Auto-génération de référence (PAY-YYYYMMDD-XXX)
- Mise à jour automatique du statut de l'enrollment
- Modes de paiement variés
- Création automatique de notification

### 8. **Diploma** 🎓
Diplôme avec cours requis
- Cours requis (ManyToMany)
- Méthode get_eligible_students()
- Durée en années

### 9. **Notification** 🔔
Notification aux utilisateurs
- Types: paiement, examen, resultat, inscription, rappel, diplome
- Priorités: low, medium, high
- Statut lu/non lu

---

## 🔌 Endpoints API

### 🔐 Authentification
```
POST   /api/auth/login/          Connexion (retourne JWT)
POST   /api/auth/register/       Inscription
POST   /api/auth/logout/         Déconnexion
GET    /api/auth/me/             Utilisateur actuel
POST   /api/auth/token/refresh/  Rafraîchir le token
```

### 👥 Ressources (CRUD complet)
```
/api/users/                  Utilisateurs
/api/students/               Étudiants
/api/teachers/               Enseignants
/api/courses/                Cours
/api/academic-records/       Notes
/api/enrollments/            Inscriptions
/api/payments/               Paiements
/api/diplomas/               Diplômes
/api/notifications/          Notifications
```

### 📊 Actions Spéciales
```
GET    /api/students/export_csv/                     Export CSV
GET    /api/students/export_excel/                   Export Excel
GET    /api/students/{id}/academic_records/          Notes
GET    /api/students/{id}/payments/                  Paiements

GET    /api/teachers/{id}/courses/                   Cours d'un enseignant
GET    /api/courses/{id}/students/                   Étudiants d'un cours

GET    /api/diplomas/{id}/eligible_students/         Étudiants éligibles
POST   /api/diplomas/{id}/generate_certificate/      Générer certificat

PATCH  /api/notifications/{id}/mark_read/            Marquer lu
PATCH  /api/notifications/mark_all_read/             Tout marquer lu

GET    /api/dashboard/stats/                         Statistiques
```

---

## 🔐 Permissions

### Permissions par Rôle

| Endpoint | Admin | Enseignant | Compta | Étudiant |
|----------|-------|------------|--------|----------|
| Users | ✅ | ❌ | ❌ | ❌ |
| Students | ✅ | ❌ | ❌ | ❌ |
| Teachers | ✅ | ❌ | ❌ | ❌ |
| Courses | ✅ | ❌ | ❌ | ❌ |
| Academic Records | ✅ | ✅ | ❌ | 👁️ Read |
| Enrollments | ✅ | ❌ | ❌ | 👁️ Read |
| Payments | ✅ | ❌ | ✅ | 👁️ Read |
| Diplomas | ✅ | ❌ | ❌ | ❌ |
| Notifications | ✅ | 👁️ Own | 👁️ Own | 👁️ Own |
| Dashboard | ✅ All | 📊 Teacher | 📊 Compta | 📊 Student |

### Classes de Permissions
- `IsAdmin` - Admin seulement
- `IsTeacher` - Enseignant seulement
- `IsCompta` - Comptable seulement
- `IsStudent` - Étudiant seulement
- `IsAdminOrTeacher` - Admin ou Enseignant
- `IsAdminOrCompta` - Admin ou Comptable
- `IsAdminOrReadOnly` - Admin write, autres read
- `IsOwnerOrAdmin` - Propriétaire ou Admin

---

## ⚙️ Fonctionnalités Automatiques

### 🤖 Auto-génération
1. **Matricule étudiant** : `ISEP2025-001` (année + numéro)
2. **Référence paiement** : `PAY-20250118-001` (date + numéro)

### 📊 Calculs automatiques
1. **Moyenne générale** : Recalculée à chaque nouvelle note
2. **Statut validation** : Auto-validé si note ≥ 14
3. **Statut paiement enrollment** : Mis à jour après paiement
4. **Solde restant** : Calculé dynamiquement

### 🔔 Notifications automatiques
1. **Nouvelle inscription** → Étudiant
2. **Nouvelle note** → Étudiant
3. **Paiement effectué** → Étudiant

### 🛡️ Validations
1. **Matricule unique** par étudiant
2. **Code cours unique**
3. **Référence paiement unique**
4. **Note unique** : student + course + année
5. **Inscription unique** : student + année

---

## 🧪 Tests

Lancer les tests :
```bash
python manage.py test
```

Tests disponibles :
- ✅ Authentification (login, logout, me)
- ✅ Création d'étudiants
- ✅ Auto-génération matricule
- ✅ Création de cours
- ✅ Validation automatique des notes
- ✅ Calcul moyenne générale
- ✅ Génération référence paiement
- ✅ Mise à jour statut enrollment

---

## 📦 Dépendances Principales

```
Django 4.2.7                    Framework web
djangorestframework 3.14.0      API REST
djangorestframework-simplejwt   JWT auth
django-cors-headers             CORS
Pillow                          Images
openpyxl                        Export Excel
reportlab                       PDF
python-decouple                 Env vars
django-filter                   Filtrage
```

---

## 🚀 Commandes Rapides

```bash
# Installation
python -m venv venv
venv\Scripts\activate           # Windows
source venv/bin/activate        # Linux/Mac
pip install -r requirements.txt

# Base de données
python manage.py makemigrations
python manage.py migrate

# Admin
python manage.py createsuperuser

# Serveur
python manage.py runserver

# Peupler avec des données de test
python manage.py shell < create_sample_data.py

# Tests
python manage.py test
```

---

## 🔧 Configuration

### Variables d'environnement (.env)
```env
SECRET_KEY=django-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DB_ENGINE=django.db.backends.sqlite3
DB_NAME=db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:5173
JWT_ACCESS_TOKEN_LIFETIME=60
JWT_REFRESH_TOKEN_LIFETIME=1440
```

### CORS configuré pour
- http://localhost:5173 (Vite)
- http://localhost:3000 (React)

---

## 📚 Documentation

- **README.md** : Documentation complète
- **INSTALLATION.md** : Guide d'installation pas à pas
- **QUICK_START.txt** : Démarrage en 6 étapes
- **PROJECT_STRUCTURE.md** : Ce fichier

---

## 🎯 Prochaines Étapes

1. ✅ Backend créé et configuré
2. 🔄 Lancer le backend
3. 🔄 Connecter le frontend React
4. 🔄 Tester l'authentification
5. 🔄 Créer des données de test
6. 🚀 Développement !

---

**Backend Django REST API pour ISEP SGE** 
Créé avec ❤️ pour l'Institut Supérieur d'Enseignement Professionnel

