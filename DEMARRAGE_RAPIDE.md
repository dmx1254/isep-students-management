# ⚡ DÉMARRAGE RAPIDE - ISEP SGE

**Système de Gestion d'École (School Management System)**

---

## 🚀 Commandes Essentielles

### Backend Django (Terminal 1)

```bash
cd backend
source venv/Scripts/activate    # Git Bash
# OU
.\venv\Scripts\Activate.ps1     # PowerShell

python manage.py runserver
```

✅ Backend sur : **http://localhost:8000**  
📡 API Documentation : **http://localhost:8000/api/**

---

### Frontend React (Terminal 2)

```bash
cd isep_sge
npm run dev
```

✅ Frontend sur : **http://localhost:5173**

---

## 🆕 Première Installation ?

### Backend

```bash
cd backend
python -m venv venv
source venv/Scripts/activate         # Git Bash (Windows)
# OU
.\venv\Scripts\Activate.ps1         # PowerShell (Windows)
# OU  
source venv/bin/activate            # Linux/Mac

pip install setuptools
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser     # Créer le compte admin
python manage.py runserver
```

**Important** : Lors de la création du superuser, utilisez `email`, `nom`, `prenom` et `password`.

### Frontend

```bash
cd isep_sge
npm install
npm run dev
```

---

## 📚 Créer Tous les Cours et Professeurs

Le projet inclut un script pour créer automatiquement **tous les cours et professeurs** organisés par filière :

### Utilisation du Script

```bash
cd backend
source venv/Scripts/activate    # Git Bash
# OU
.\venv\Scripts\Activate.ps1     # PowerShell

# Méthode 1 : Via le shell Django (recommandé)
python manage.py shell < create_all_courses_and_teachers.py

# Méthode 2 : Directement
python create_all_courses_and_teachers.py
```

### Ce que crée le script

✅ **~35 enseignants** uniques avec leurs comptes User  
✅ **~80+ cours** répartis sur toutes les filières :
- **FCA** : Froid & Climatisation Automobile
- **EEA** : Électricité Électronique Automobile
- **EMA** : Électronique Mécanique Automobile
- **RSIOT** : Réseaux et Sécurité IoT
- **DBE** : Développement et Base de Données
- **ABD** : Administration de Base de Données
- **CPA** : Carrosserie & Peinture Automobile
- **ASSC** : Administration Système et Sécurité

### Informations de connexion des enseignants

Après l'exécution du script, tous les enseignants auront :
- **Email** : `[nom_professeur]@isep.edu` (ex: `tall@isep.edu`)
- **Mot de passe par défaut** : `Teacher@ISEP2024`
- **Rôle** : Enseignant

**Exemple de compte créé** :
- Email : `tall@isep.edu`
- Mot de passe : `Teacher@ISEP2024`
- Nom : TALL Moussa (spécialité TIC)

### Notes importantes

⚠️ Le script vérifie les doublons avant création (idempotent)  
⚠️ Vous pouvez l'exécuter plusieurs fois sans créer de doublons  
⚠️ Les enseignants doivent changer leur mot de passe à la première connexion

---

## 👥 Rôles Utilisateur

Le système dispose de **4 rôles** avec des permissions différentes :

### 🔴 **Admin** (Administrateur)
- ✅ Gestion complète (étudiants, enseignants, cours, utilisateurs)
- ✅ Saisie et modification de toutes les notes
- ✅ Gestion des diplômes et emplois du temps
- ✅ Gestion des utilisateurs (création de comptes admin, enseignant, comptable)
- ✅ Accès aux rapports financiers
- ✅ Export CSV/Excel de toutes les données

### 🟦 **Enseignant**
- ✅ Visualisation des étudiants inscrits à ses cours
- ✅ Gestion de ses propres cours
- ✅ Inscription/désinscription d'étudiants à SES cours
- ✅ Saisie de notes pour ses cours (par semestre S1/S2)
- ✅ Consultation de son emploi du temps
- ✅ Vue "Mes Cours" et "Mes Étudiants"
- ✅ Modification de son profil personnel

### 🟢 **Comptable** (Compta)
- ✅ Gestion complète des paiements (créer, modifier, supprimer)
- ✅ Tableau de bord financier avec statistiques
- ✅ Rapports financiers détaillés (par mois, trimestre, année)
- ✅ Graphiques de revenus et paiements
- ✅ Export des rapports (CSV/Excel)
- ✅ Suivi des inscriptions et montants en attente

### 🟣 **Étudiant**
- ✅ Tableau de bord personnel avec statistiques
- ✅ Consultation de ses notes (par semestre et année)
- ✅ Consultation de son emploi du temps
- ✅ Suivi de ses paiements et solde restant
- ✅ Visualisation de son profil
- ✅ Accès à ses notifications

---

## 🔐 Connexion

1. **Ouvrir** : http://localhost:5173
2. **Se connecter** avec les identifiants :
   - **Superuser** créé via `createsuperuser` (rôle admin)
   - OU avec un compte créé via l'interface admin

**Note** : Le mot de passe est automatiquement généré lors de la création d'utilisateurs (étudiants, enseignants, comptables) et affiché dans une notification toast.

---

## 📋 Fonctionnalités Principales

### 🎓 Gestion Académique

#### Étudiants (`/etudiants` - Admin)
- ✅ Création, modification, suppression d'étudiants
- ✅ Génération automatique de matricule (ISEP-YYYY-NNN)
- ✅ Calcul automatique des moyennes :
  - Moyenne 1er Semestre (S1)
  - Moyenne 2nd Semestre (S2)
  - Moyenne Générale = (S1 + S2) / 2
- ✅ Export CSV et Excel avec toutes les moyennes
- ✅ Filtrage par filière et recherche
- ✅ **Mot de passe auto-généré** (copié automatiquement dans le presse-papier)

#### Enseignants (`/enseignants` - Admin)
- ✅ Gestion complète des enseignants
- ✅ Attribution de spécialité (TIC ou Automobile)
- ✅ Gestion des matières enseignées
- ✅ **Gestion des mots de passe** :
  - Génération automatique lors de la création
  - Réinitialisation possible (mot de passe affiché)
  - Modification via le formulaire d'édition

#### Utilisateurs (`/utilisateurs` - Admin)
- ✅ **Gestion centralisée de tous les utilisateurs**
- ✅ Création d'utilisateurs avec sélection du rôle :
  - Admin, Enseignant, Comptable, Étudiant
- ✅ Activation/désactivation de comptes
- ✅ Modification des informations utilisateur
- ✅ **Mot de passe auto-généré** si non fourni lors de la création

#### Cours (`/cours` - Admin & Enseignant)
- ✅ Gestion des cours par filière et semestre
- ✅ Attribution de plusieurs enseignants par cours
- ✅ **Inscription d'étudiants aux cours** (Admin & Enseignants)
- ✅ Gestion des crédits ECTS
- ✅ Vue "Mes Cours" pour les enseignants

#### Notes - Suivi Académique (`/suivi-academique` - Admin & Enseignant)
- ✅ Saisie par semestre (S1 ou S2)
- ✅ Validation automatique (≥10 = validé)
- ✅ Modification et suppression de notes
- ✅ Filtres par semestre, filière, cours
- ✅ Affichage des moyennes S1, S2, Générale
- ✅ Couleurs automatiques : 🟢 Vert (≥14), 🟠 Orange (≥10), 🔴 Rouge (<10)

#### Emplois du Temps (`/emplois-du-temps` - Admin)
- ✅ Gestion complète des horaires
- ✅ Attribution de salles
- ✅ Vue hebdomadaire avec heures et jours
- ✅ Filtrage par cours et enseignant

---

### 💰 Gestion Financière

#### Paiements (`/paiements` - Admin & Compta)
- ✅ Création, modification, suppression de paiements
- ✅ Génération automatique de référence (PAY-YYYYMMDD-XXX)
- ✅ Mise à jour automatique du statut d'inscription
- ✅ Filtrage par étudiant, statut, mode de paiement
- ✅ Statuts : Confirmé, En attente, Échoué

#### Tableau de Bord Comptable (`/tableau-de-bord` - Compta)
- ✅ Statistiques financières en temps réel :
  - Revenus totaux
  - Revenus mensuels
  - Montant en attente
  - Nombre de paiements confirmés
- ✅ Graphiques :
  - Revenus par mois (graphique linéaire)
  - Statut des paiements (graphique circulaire)
- ✅ Liste des paiements récents
- ✅ Résumé financier avec taux de recouvrement

#### Rapports Financiers (`/rapports-financiers` - Compta)
- ✅ **Filtres de période** :
  - Par mois (12 derniers mois)
  - Par trimestre (Q1, Q2, Q3, Q4)
  - Par année (5 dernières années)
  - Personnalisé (plage de dates)
- ✅ **Statistiques détaillées** :
  - Revenus totaux et paiements confirmés
  - Montant en attente et paiement moyen
  - Statistiques des inscriptions
- ✅ **Graphiques interactifs** :
  - Revenus par jour (graphique linéaire)
  - Paiements par statut (graphique circulaire)
  - Revenus par mode de paiement (graphique en barres)
- ✅ **Tableau détaillé** des paiements filtrés
- ✅ **Export CSV/Excel** (structure prête)

---

### 📊 Tableaux de Bord

#### Dashboard Admin
- Statistiques globales (étudiants, enseignants, cours, revenus)
- Vue d'ensemble des performances académiques

#### Dashboard Enseignant
- Nombre de cours enseignés
- Nombre d'étudiants
- Notes à saisir
- Examens à venir

#### Dashboard Comptable
- Statistiques financières détaillées
- Graphiques de revenus
- Paiements récents
- Résumé financier

#### Dashboard Étudiant
- Moyenne générale et modules validés
- Cours inscrits
- Dernières notes
- Situation financière
- Vue hebdomadaire de l'emploi du temps

---

## 📝 Données de Test (Alternative)

Pour créer des données de test simples (quelques étudiants, enseignants et cours) :

```bash
cd backend
source venv/Scripts/activate
python manage.py shell < create_sample_data.py
```

Ce script crée :
- 1 admin (admin@isep.edu / admin123)
- 3 enseignants
- 5 étudiants
- 6 cours
- Quelques notes et paiements de test

---

## 🧪 Test Rapide (Workflow Complet)

1. ✅ **Créer un enseignant** : `/enseignants` → Ajouter Enseignant
   - Le mot de passe généré s'affiche dans une notification toast

2. ✅ **Créer un étudiant** : `/etudiants` → Ajouter Étudiant
   - Le mot de passe est **copié automatiquement** dans le presse-papier
   - Notification toast avec email et mot de passe

3. ✅ **Créer un cours** : `/cours` → Ajouter un Cours
   - Attribuer l'enseignant créé

4. ✅ **Inscrire l'étudiant au cours** : `/cours` → 👥 (icône utilisateurs) → Sélectionner étudiant

5. ✅ **Ajouter une note S1** : `/suivi-academique` → Ajouter une note
   - Sélectionner l'étudiant, le cours, semestre S1, et la note

6. ✅ **Vérifier la moyenne** : `/etudiants` → Voir colonne "Moyenne S1"

7. ✅ **Créer un compte comptable** : `/utilisateurs` → Ajouter Utilisateur → Rôle "Comptable"
   - Le mot de passe généré s'affiche

8. ✅ **Consulter les rapports financiers** : Connecté en tant que comptable → `/rapports-financiers`

---

## 🔧 Gestion des Mots de Passe

### Pour les Administrateurs

Le système génère automatiquement des mots de passe sécurisés lors de la création :
- ✅ **Étudiants** : Mot de passe copié automatiquement dans le presse-papier + notification toast (5 secondes)
- ✅ **Enseignants** : Mot de passe affiché dans une notification toast (10 secondes)
- ✅ **Utilisateurs** : Mot de passe affiché dans une notification toast (10 secondes) + copié si possible

### Réinitialisation

- ✅ **Enseignants** : Via le formulaire d'édition → Champ "Nouveau mot de passe"
- ✅ **Utilisateurs** : Via le formulaire d'édition → Champ "Nouveau mot de passe"
- ✅ Les nouveaux mots de passe sont affichés après modification

**Important** : Les mots de passe sont hashés dans la base de données et ne peuvent pas être récupérés après création.

---

## 🐛 Résolution de Problèmes

### Backend ne démarre pas

```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend ne démarre pas

```bash
cd isep_sge
npm install
npm run dev
```

### Erreur de migration

```bash
cd backend
# Supprimer la base de données (ATTENTION : perte de données)
del db.sqlite3         # Windows
# OU
rm db.sqlite3          # Linux/Mac

python manage.py migrate
python manage.py createsuperuser
```

### Erreur de connexion API

1. Vérifier que le backend tourne sur **http://localhost:8000**
2. Vérifier le fichier `isep_sge/src/config/api.ts` :
   ```typescript
   BASE_URL: 'http://localhost:8000/api'
   ```
3. Vérifier les permissions CORS dans `backend/isep_backend/settings.py`

### Erreur 403 (Forbidden)

- Vérifier que vous êtes bien connecté avec le bon rôle
- Les étudiants ne peuvent accéder qu'à leurs propres données
- Les enseignants ne peuvent modifier que leurs propres cours

---

## 📁 Structure du Projet

```
isep/
├── backend/                 # API Django REST Framework
│   ├── api/                # Application principale
│   │   ├── models.py       # Modèles de données
│   │   ├── views.py        # ViewSets et endpoints
│   │   ├── serializers.py  # Sérialiseurs
│   │   └── permissions.py  # Permissions personnalisées
│   ├── isep_backend/       # Configuration Django
│   ├── manage.py
│   └── requirements.txt
│
└── isep_sge/               # Frontend React + TypeScript
    ├── src/
    │   ├── components/     # Composants React
    │   ├── contexts/       # Context API (Auth, Data)
    │   ├── services/       # Services API
    │   ├── types/          # Types TypeScript
    │   └── utils/          # Utilitaires
    ├── package.json
    └── vite.config.ts
```

---

## 📖 Documentation Complète

- **README.md** : Guide complet du projet et fonctionnalités détaillées
- **backend/README.md** : Documentation technique backend
- **backend/QUICK_START.txt** : Guide backend détaillé
- **PROJET_TERMINE.md** : Récapitulatif des fonctionnalités
- **isep_sge/README.md** : Documentation frontend

---

## 🔗 URLs Importantes

### Frontend
- **Application** : http://localhost:5173
- **Tableau de bord** : http://localhost:5173/tableau-de-bord
- **Étudiants** : http://localhost:5173/etudiants (Admin)
- **Enseignants** : http://localhost:5173/enseignants (Admin)
- **Utilisateurs** : http://localhost:5173/utilisateurs (Admin)
- **Paiements** : http://localhost:5173/paiements (Admin & Compta)
- **Rapports Financiers** : http://localhost:5173/rapports-financiers (Compta)

### Backend
- **API** : http://localhost:8000/api/
- **Login** : http://localhost:8000/api/auth/login/
- **Dashboard Stats** : http://localhost:8000/api/dashboard/stats/

---

## ⚠️ Points Importants

1. **Toujours créer un superuser** avant de démarrer pour avoir un compte admin
2. **Les mots de passe sont auto-générés** lors de la création d'utilisateurs (copie automatique pour étudiants)
3. **Les moyennes sont calculées automatiquement** après saisie des notes
4. **Les inscriptions aux cours sont séparées** des notes (plus de notes à 0 automatiques)
5. **Les rôles ont des permissions strictes** : vérifier les permissions avant d'accéder à une page

---

**Bon développement ! 🎉**

Si vous rencontrez des problèmes, consultez la documentation complète ou les fichiers de logs dans la console du navigateur (F12).
