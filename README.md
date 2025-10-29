# 🎓 ISEP - Système de Gestion des Étudiants (SGE)

## 📋 Description

Système de gestion complet pour établissement scolaire avec gestion des étudiants, enseignants, cours, notes, paiements, diplômes et emplois du temps.

### 🏗️ Architecture

- **Frontend** : React + TypeScript + Vite + TailwindCSS
- **Backend** : Django REST Framework + SQLite
- **Authentification** : JWT (JSON Web Tokens)
- **État Global** : React Context API

---

## 🚀 Démarrage Rapide

### Prérequis

- **Node.js** 18+ et npm
- **Python** 3.10+
- **Git**

### Installation Complète

#### 1️⃣ Backend Django

```bash
cd backend

# Créer l'environnement virtuel
python -m venv venv

# Activer l'environnement
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Windows Git Bash:
source venv/Scripts/activate
# Linux/Mac:
source venv/bin/activate

# Installer les dépendances
python -m pip install --upgrade pip
pip install setuptools
pip install -r requirements.txt

# Créer la base de données
python manage.py makemigrations
python manage.py migrate

# Créer un compte administrateur
python manage.py createsuperuser

# Lancer le serveur
python manage.py runserver
```

**Backend accessible sur** : http://localhost:8000

#### 2️⃣ Frontend React (nouveau terminal)

```bash
cd isep_sge

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

**Frontend accessible sur** : http://localhost:5173

---

## 👥 Rôles et Permissions

### 🔐 4 Rôles Disponibles

| Rôle | Accès | Permissions |
|------|-------|-------------|
| **Admin** | Tous les menus | CRUD complet sur toutes les ressources |
| **Enseignant** | Cours, Notes, Étudiants | Lecture : Tous les étudiants<br>Écriture : Ses cours uniquement<br>Profil : Modifiable |
| **Comptable** | Paiements, Rapports | CRUD sur paiements<br>Lecture : Étudiants, Inscriptions |
| **Étudiant** | Dashboard, Profil, Documents | Lecture : Ses propres données uniquement |

### 🎯 Fonctionnalités par Rôle

#### Admin
- ✅ Gestion complète des étudiants, enseignants, cours
- ✅ Saisie et modification de toutes les notes
- ✅ Gestion des diplômes et emplois du temps
- ✅ Accès aux rapports financiers
- ✅ Inscription/désinscription d'étudiants aux cours

#### Enseignant
- ✅ Visualisation de tous les étudiants
- ✅ Gestion de ses propres cours
- ✅ Inscription/désinscription d'étudiants à SES cours
- ✅ Saisie de notes pour ses cours (par semestre)
- ✅ Consultation de son emploi du temps
- ✅ Modification de son profil personnel

#### Comptable
- ✅ Gestion complète des paiements
- ✅ Rapports financiers
- ✅ Suivi des inscriptions

#### Étudiant
- ✅ Consultation de ses notes (par semestre)
- ✅ Consultation de son emploi du temps
- ✅ Suivi de ses paiements
- ✅ Téléchargement de documents

---

## 📚 Fonctionnalités Principales

### 🎓 Gestion Académique

#### Étudiants
- ✅ CRUD complet (Admin)
- ✅ Calcul automatique des moyennes par semestre :
  - Moyenne 1er Semestre
  - Moyenne 2nd Semestre
  - Moyenne Générale (S1 + S2) / 2
- ✅ Export CSV et Excel avec moyennes détaillées
- ✅ Génération automatique de matricule (ETU-YYYY-NNN)

#### Cours
- ✅ Gestion des cours par filière et semestre
- ✅ Attribution de plusieurs enseignants par cours
- ✅ **Inscription d'étudiants aux cours** (Admin & Enseignants)
- ✅ Gestion des crédits ECTS

#### Notes (Suivi Académique)
- ✅ Saisie par semestre (S1 ou S2)
- ✅ Validation automatique (≥10 = validé)
- ✅ Modification et suppression de notes
- ✅ Filtres par semestre
- ✅ Affichage des moyennes S1, S2, Générale
- ✅ Couleurs automatiques (vert/orange/rouge)
- ✅ Pas de création automatique de note à 0

#### Diplômes
- ✅ Sélection de cours requis par diplôme
- ✅ Calcul automatique des étudiants éligibles
- ✅ Génération de certificats

### 💰 Gestion Financière

#### Paiements
- ✅ Enregistrement des paiements
- ✅ Génération automatique de références (PAY-YYYYMMDD-NNN)
- ✅ Suivi du statut (confirmé/en attente/échoué)
- ✅ Multiples modes de paiement

#### Inscriptions
- ✅ Gestion des inscriptions annuelles
- ✅ Suivi du montant payé/restant
- ✅ Statuts : payé/partiel/non payé
- ✅ Mise à jour automatique selon les paiements

### 📅 Emplois du Temps

- ✅ Création de créneaux horaires (Admin)
- ✅ Association cours/salle/horaire
- ✅ Contrainte d'unicité (jour/heure/salle)
- ✅ Affichage pour enseignants (leurs cours)
- ✅ Affichage pour étudiants (cours inscrits)
- ✅ Vue hebdomadaire en grille

### 🔔 Notifications

- ✅ Notifications automatiques :
  - Nouvelle note saisie
  - Paiement enregistré
  - Inscription confirmée
- ✅ Marquer comme lu
- ✅ Marquer tout comme lu
- ✅ Priorités (basse/moyenne/haute)

---

## 📂 Structure du Projet

```
isep/
├── backend/                    # Django Backend
│   ├── api/
│   │   ├── models.py          # Modèles de données
│   │   ├── serializers.py     # Sérialisation DRF
│   │   ├── views.py           # Logique API
│   │   ├── permissions.py     # Permissions personnalisées
│   │   ├── urls.py            # Routes API
│   │   └── signals.py         # Signaux Django
│   ├── config/                # Configuration Django
│   ├── manage.py
│   ├── requirements.txt       # Dépendances Python
│   └── QUICK_START.txt        # Guide de démarrage backend
│
└── isep_sge/                  # Frontend React
    ├── src/
    │   ├── components/        # Composants React
    │   │   ├── Academic/      # Suivi académique
    │   │   ├── Students/      # Gestion étudiants
    │   │   ├── Teachers/      # Gestion enseignants
    │   │   ├── Courses/       # Gestion cours
    │   │   ├── Payments/      # Gestion paiements
    │   │   ├── Diplomas/      # Gestion diplômes
    │   │   ├── Dashboard/     # Tableaux de bord
    │   │   └── Auth/          # Authentification
    │   ├── contexts/          # Contextes React
    │   │   ├── AuthContext    # Gestion authentification
    │   │   └── DataContext    # Gestion données globales
    │   ├── services/          # Services API
    │   ├── types/             # Types TypeScript
    │   └── config/            # Configuration
    └── package.json
```

---

## 🔑 Comptes par Défaut

Après avoir créé un superuser avec `python manage.py createsuperuser`, vous pouvez :

1. **Se connecter sur le frontend** : http://localhost:5173
2. **Créer d'autres utilisateurs** :
   - Admin : Depuis Django Admin ou l'interface
   - Enseignants : Avec mot de passe depuis l'interface Admin
   - Étudiants : Depuis l'interface Admin

---

## 🛠️ Technologies Utilisées

### Backend
- **Django 4.2+** : Framework web Python
- **Django REST Framework** : API REST
- **djangorestframework-simplejwt** : Authentification JWT
- **django-cors-headers** : Gestion CORS
- **django-filter** : Filtrage avancé
- **Pillow** : Gestion d'images
- **openpyxl** : Export Excel

### Frontend
- **React 18** : Framework JavaScript
- **TypeScript** : Typage statique
- **Vite** : Build tool moderne
- **TailwindCSS** : Framework CSS
- **React Router** : Navigation
- **Axios** : Client HTTP
- **Sonner** : Notifications toast
- **Lucide React** : Icônes
- **date-fns** : Gestion des dates
- **XLSX** : Export Excel
- **jsPDF** : Génération PDF

---

## 📊 Modèles de Données

### Principaux Modèles

1. **User** : Utilisateurs avec rôles (admin/enseignant/compta/etudiant)
2. **Student** : Étudiants avec filière, niveau, moyenne
3. **Teacher** : Enseignants avec spécialité, matières
4. **Course** : Cours avec crédits, filière, semestre
5. **CourseEnrollment** : Inscription d'étudiants aux cours
6. **AcademicRecord** : Notes par semestre avec validation auto
7. **Enrollment** : Inscriptions annuelles avec paiement
8. **Payment** : Paiements avec référence auto
9. **Schedule** : Emplois du temps (jour/heure/salle)
10. **Diploma** : Diplômes avec cours requis
11. **Notification** : Notifications utilisateurs

### Relations Clés

- `Student` → `CourseEnrollment` → `Course` (Inscriptions aux cours)
- `Student` → `AcademicRecord` → `Course` (Notes par semestre)
- `Teacher` → `Course` (Enseignement)
- `Student` → `Enrollment` (Inscription annuelle)
- `Student` → `Payment` (Paiements)

---

## 🎨 Fonctionnalités Spéciales

### 📝 Système de Notes par Semestre

- Une note par semestre (S1 et S2) pour chaque cours
- Calcul automatique des moyennes :
  - Moyenne S1 : Moyenne de toutes les notes S1
  - Moyenne S2 : Moyenne de toutes les notes S2
  - Moyenne Générale : (Moy S1 + Moy S2) / 2
- Validation automatique : note ≥ 10 = validé
- Couleurs : Vert (≥14), Orange (≥10), Rouge (<10)

### 📚 Inscription aux Cours

**Nouveau système** : Séparation inscription/notes
- Inscription = `CourseEnrollment` (pas de note)
- Note = `AcademicRecord` (saisie manuelle)
- Plus de notes à 0 automatiques !

### 👥 Gestion des Étudiants par Cours

- Admin et Enseignants peuvent gérer les inscriptions
- Interface modale avec :
  - Recherche d'étudiants
  - Ajout au cours (crée CourseEnrollment)
  - Retrait du cours (supprime CourseEnrollment)
  - Liste des étudiants inscrits

### 📊 Exports Avancés

- **CSV** : Données tabulaires simples
- **Excel** : Formatage avancé avec XLSX
- **PDF** : Génération de certificats (diplômes)
- Inclut les moyennes par semestre dans les exports

---

## 🔐 Sécurité

### Authentification
- JWT avec access token (5 min) et refresh token (24h)
- Hashage des mots de passe (Django bcrypt)
- Protection CSRF désactivée (API stateless)

### Permissions Backend
- `IsAdmin` : Admin uniquement
- `IsAdminOrTeacher` : Admin ou Enseignant
- `IsAdminOrCompta` : Admin ou Comptable
- `IsOwnerOrAdmin` : Propriétaire ou Admin (pour profils)
- Permissions dynamiques par ViewSet et action

### Permissions Frontend
- Routes protégées avec `ProtectedRoute`
- Filtres de données selon le rôle
- Boutons conditionnels selon les permissions
- Validation côté client et serveur

---

## 📡 API Endpoints

### Authentification
- `POST /api/auth/login/` - Connexion
- `POST /api/auth/register/` - Inscription
- `POST /api/auth/logout/` - Déconnexion
- `GET /api/auth/me/` - Utilisateur connecté
- `POST /api/auth/token/refresh/` - Rafraîchir le token

### Ressources CRUD
- `/api/students/` - Étudiants
- `/api/teachers/` - Enseignants
- `/api/courses/` - Cours
- `/api/course-enrollments/` - Inscriptions aux cours
- `/api/academic-records/` - Notes
- `/api/enrollments/` - Inscriptions annuelles
- `/api/payments/` - Paiements
- `/api/schedules/` - Emplois du temps
- `/api/diplomas/` - Diplômes
- `/api/notifications/` - Notifications

### Dashboards
- `GET /api/dashboard/stats/` - Statistiques selon le rôle

---

## 🎯 Cas d'Usage Principaux

### Pour un Admin

1. **Créer un cours** : `/cours` → Ajouter un Cours
2. **Assigner un enseignant** : Sélectionner dans la liste
3. **Créer un étudiant** : `/etudiants` → Ajouter Étudiant
4. **Inscrire l'étudiant au cours** : `/cours` → 👥 → Sélectionner étudiant
5. **L'enseignant saisit la note** : `/suivi-academique` → Ajouter une note (S1 ou S2)
6. **Consulter les moyennes** : `/etudiants` → Voir S1, S2, Générale

### Pour un Enseignant

1. **Voir ses cours** : `/mes-cours` ou `/cours`
2. **Inscrire un étudiant à son cours** : `/cours` → 👥 (icône Users)
3. **Saisir les notes** : `/suivi-academique` → Choisir S1 ou S2
4. **Consulter son emploi du temps** : `/mon-emploi-du-temps`
5. **Modifier son profil** : Cliquer sur avatar → `/profil`

### Pour un Étudiant

1. **Voir ses notes** : Dashboard → Section "Mes Dernières Notes"
2. **Consulter son emploi du temps** : `/mon-emploi-du-temps`
3. **Suivre ses paiements** : `/mes-paiements`
4. **Mettre à jour son profil** : Cliquer sur avatar → `/profil`

---

## 🧪 Tests et Développement

### Vérifier que tout fonctionne

1. ✅ Backend lancé : http://localhost:8000/api/
2. ✅ Frontend lancé : http://localhost:5173
3. ✅ Connexion admin : Login avec superuser
4. ✅ Créer un enseignant avec mot de passe
5. ✅ Créer un étudiant
6. ✅ Créer un cours et assigner l'enseignant
7. ✅ Inscrire l'étudiant au cours (via 👥)
8. ✅ Se déconnecter et se reconnecter en tant qu'enseignant
9. ✅ Saisir une note S1 puis une note S2 pour le même cours
10. ✅ Vérifier les moyennes dans `/etudiants`

### Réinitialiser les Données

```bash
cd backend
python manage.py flush  # ⚠️ Supprime TOUTES les données
python manage.py createsuperuser  # Recréer un admin
```

---

## 🐛 Dépannage

### Backend ne démarre pas
- Vérifiez que le venv est activé
- Réinstallez les dépendances : `pip install -r requirements.txt`
- Vérifiez Python 3.10+ : `python --version`

### Erreur de migration
```bash
cd backend
# Supprimer les migrations problématiques
rm -rf api/migrations/00*.py  # Gardez __init__.py
python manage.py makemigrations
python manage.py migrate
```

### Frontend ne se connecte pas au backend
- Vérifiez que le backend tourne sur http://localhost:8000
- Vérifiez la configuration dans `isep_sge/src/config/api.ts`
- Ouvrez la console navigateur (F12) pour voir les erreurs

### CORS Error
- Vérifiez `CORS_ALLOWED_ORIGINS` dans `backend/config/settings.py`
- Par défaut : `http://localhost:5173` (Vite dev server)

---

## 📖 Documentation Complémentaire

- **Backend** : `backend/README.md` et `backend/QUICK_START.txt`
- **Installation Backend** : `backend/INSTALLATION.md`
- **Structure Backend** : `backend/PROJECT_STRUCTURE.md`

---

## 🚀 Déploiement en Production

### Backend Django

1. Modifier `settings.py` :
   ```python
   DEBUG = False
   ALLOWED_HOSTS = ['votre-domaine.com']
   ```
2. Utiliser PostgreSQL au lieu de SQLite
3. Configurer les variables d'environnement
4. Collecter les fichiers statiques : `python manage.py collectstatic`
5. Déployer sur Heroku/Railway/PythonAnywhere/etc.

### Frontend React

1. Build de production :
   ```bash
   cd isep_sge
   npm run build
   ```
2. Déployer le dossier `dist/` sur Netlify/Vercel/etc.
3. Configurer `BASE_URL` vers votre API backend

---

## 👨‍💻 Contributeur

Développé avec l'aide de **Claude (Anthropic)** - Premier projet Django réussi ! 🎉

---

## 📝 Licence

Projet académique - ISEP

---

## 🆘 Support

Pour toute question ou problème :
1. Vérifiez les logs du backend (terminal)
2. Vérifiez la console navigateur (F12)
3. Consultez les fichiers `.md` de documentation

---

**Bon développement ! 🚀**

