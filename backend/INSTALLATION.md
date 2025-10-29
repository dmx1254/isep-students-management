# 🚀 Guide d'Installation - ISEP SGE Backend

## Installation Rapide

### 1. Créer l'environnement virtuel

```bash
cd backend
python -m venv venv
```

### 2. Activer l'environnement virtuel

**Windows (PowerShell):**
```bash
.\venv\Scripts\Activate.ps1
```

**Windows (Git Bash):**
```bash
source venv/Scripts/activate
```

**Windows (CMD):**
```bash
venv\Scripts\activate.bat
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

💡 **Vous devriez voir `(venv)` devant votre prompt**

### 3. Mettre à jour pip

```bash
python -m pip install --upgrade pip
```

### 4. Installer setuptools (Important!)

```bash
pip install setuptools
```

💡 **Nécessaire pour Python 3.13+**

### 5. Installer les dépendances

```bash
pip install -r requirements.txt
```

### 6. Créer les migrations et la base de données

```bash
python manage.py makemigrations
python manage.py migrate
```

### 7. Créer un super utilisateur (admin)

```bash
python manage.py createsuperuser
```

Remplir les informations demandées :
- Email : admin@isep.edu
- Nom : Admin
- Prénom : Système
- Password : (votre mot de passe)
- Password (again) : (confirmation)

### 8. Lancer le serveur

```bash
python manage.py runserver
```

Le backend sera accessible sur : **http://localhost:8000**

L'admin Django sera accessible sur : **http://localhost:8000/admin/**

---

## 🚀 Installation Rapide (Une seule ligne - Git Bash)

```bash
cd backend && python -m venv venv && source venv/Scripts/activate && python -m pip install --upgrade pip && pip install setuptools && pip install -r requirements.txt && python manage.py makemigrations && python manage.py migrate
```

Ensuite :
```bash
python manage.py createsuperuser
python manage.py runserver
```

---

## 🧪 Tester l'API

### Obtenir un token JWT

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@isep.edu","password":"votre_mot_de_passe"}'
```

Vous recevrez une réponse avec :
```json
{
  "user": {...},
  "access": "eyJ0eXAiOiJKV1QiLCJh...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJh..."
}
```

### Utiliser le token pour les requêtes

Toutes les requêtes suivantes doivent inclure le header :
```
Authorization: Bearer <votre_access_token>
```

---

## 📊 Créer des données de test

### Option 1 : Via l'admin Django

1. Allez sur http://localhost:8000/admin/
2. Connectez-vous avec votre super utilisateur
3. Créez des étudiants, enseignants, cours, etc.

### Option 2 : Via l'API

**Créer un étudiant :**
```bash
curl -X POST http://localhost:8000/api/students/ \
  -H "Authorization: Bearer <votre_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "DIOP",
    "prenom": "Amadou",
    "email": "amadou.diop@isep.edu",
    "telephone": "+221770000001",
    "filiere": "EMA",
    "niveau": "BTS2",
    "genre_etudiant": "Licence",
    "date_naissance": "2002-03-15",
    "adresse": "Dakar, Sénégal",
    "statut_inscription": "inscrit"
  }'
```

**Créer un enseignant :**
```bash
curl -X POST http://localhost:8000/api/teachers/ \
  -H "Authorization: Bearer <votre_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "KANE",
    "prenom": "Ibrahim",
    "email": "ibrahim.kane@isep.edu",
    "telephone": "+221775000001",
    "specialite": "Mécanique Automobile",
    "matieres": ["Mécanique générale", "Thermodynamique"],
    "salaire": 650000,
    "date_embauche": "2020-09-01"
  }'
```

**Créer un cours :**
```bash
curl -X POST http://localhost:8000/api/courses/ \
  -H "Authorization: Bearer <votre_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "BTS-EMA101",
    "titre": "Mécanique générale",
    "description": "Bases de la mécanique appliquée",
    "credits": 5,
    "semestre": 1,
    "filiere": "EMA"
  }'
```

---

## 🔧 Configuration du Frontend

Une fois le backend lancé, configurez votre frontend React pour se connecter :

Dans votre fichier de configuration frontend (`.env` ou `config.js`) :

```env
VITE_API_URL=http://localhost:8000/api
```

---

## 📱 Endpoints disponibles

### Authentification
- `POST /api/auth/login/` - Connexion
- `POST /api/auth/register/` - Inscription
- `GET /api/auth/me/` - Utilisateur actuel

### Ressources principales
- `/api/students/` - Étudiants (CRUD)
- `/api/teachers/` - Enseignants (CRUD)
- `/api/courses/` - Cours (CRUD)
- `/api/academic-records/` - Notes (CRUD)
- `/api/enrollments/` - Inscriptions (CRUD)
- `/api/payments/` - Paiements (CRUD)
- `/api/diplomas/` - Diplômes (CRUD)
- `/api/notifications/` - Notifications (CRUD)

### Dashboard
- `GET /api/dashboard/stats/` - Statistiques (adapté selon le rôle)

---

## ⚠️ Problèmes courants

### Erreur "No module named 'pkg_resources'"

```bash
pip install setuptools
```

### Erreur "No module named 'rest_framework'"

```bash
pip install -r requirements.txt
```

### Erreur "Table doesn't exist"

```bash
python manage.py migrate
```

### Erreur avec Pillow ou psycopg2 (Python 3.13+)

Les versions dans `requirements.txt` sont déjà compatibles Python 3.13.
Si problème, vérifiez :
```bash
pip install --upgrade Pillow
```

### Erreur CORS

Vérifiez que votre frontend URL est dans le `.env` :
```
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Port 8000 déjà utilisé

```bash
python manage.py runserver 8001
```

### Erreur d'activation venv sur PowerShell

Si vous avez une erreur de politique d'exécution :
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Ensuite réessayez :
```powershell
.\venv\Scripts\Activate.ps1
```

---

## 🎯 Prochaines étapes

1. ✅ Lancer le backend
2. ✅ Créer un super utilisateur
3. ✅ Tester l'API via l'admin ou Postman
4. ✅ Configurer le frontend React pour utiliser l'API
5. ✅ Créer des données de test
6. 🚀 Commencer le développement !

---

## 📞 Support

En cas de problème, vérifiez :
1. Python version >= 3.9
2. Environnement virtuel activé
3. Toutes les dépendances installées
4. Migrations appliquées
5. Fichier .env correctement configuré

Consultez le fichier `README.md` pour plus de détails.

