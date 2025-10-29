# 🎓 ISEP SGE - Frontend React

## 🚀 Démarrage

```bash
# Installation des dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

**Application accessible sur** : http://localhost:5173

---

## 🏗️ Stack Technique

- **React 18** avec TypeScript
- **Vite** : Build tool ultra-rapide
- **TailwindCSS** : Framework CSS utility-first
- **React Router** : Navigation
- **Axios** : Client HTTP
- **Sonner** : Notifications toast élégantes
- **Lucide React** : Icônes modernes
- **XLSX** : Export Excel
- **jsPDF** : Génération PDF

---

## 📂 Structure

```
src/
├── components/          # Composants React
│   ├── Academic/       # Suivi académique (notes)
│   ├── Students/       # Gestion des étudiants
│   ├── Teachers/       # Gestion des enseignants
│   ├── Courses/        # Gestion des cours
│   ├── Payments/       # Gestion des paiements
│   ├── Diplomas/       # Gestion des diplômes
│   ├── Dashboard/      # Tableaux de bord par rôle
│   ├── Layout/         # Layout (Header, Sidebar)
│   ├── Auth/           # Authentification
│   └── Profile/        # Profil utilisateur
├── contexts/           # Contextes React
│   ├── AuthContext.tsx # Gestion auth & utilisateur
│   └── DataContext.tsx # Données globales (CRUD)
├── services/           # Services API (Axios)
│   ├── api.ts          # Instance Axios configurée
│   ├── auth.ts         # Service auth (login/logout)
│   ├── students.ts     # API étudiants
│   ├── teachers.ts     # API enseignants
│   ├── courses.ts      # API cours
│   ├── courseEnrollments.ts  # API inscriptions cours
│   ├── academicRecords.ts    # API notes
│   ├── payments.ts     # API paiements
│   └── ...             # Autres services
├── types/              # Types TypeScript
│   └── index.ts        # Interfaces de données
├── config/             # Configuration
│   └── api.ts          # URLs API
├── App.tsx             # Routes principales
└── main.tsx            # Point d'entrée
```

---

## 🔐 Authentification

### Contexte `AuthContext`

```typescript
const { user, login, logout, isAuthenticated, error } = useAuth();
```

- **user** : Utilisateur connecté avec rôle
- **login(email, password)** : Connexion JWT
- **logout()** : Déconnexion
- **isAuthenticated** : Booléen de connexion
- **error** : Message d'erreur éventuel

### Routes Protégées

```typescript
<ProtectedRoute allowedRoles={['admin']}>
  <AdminPage />
</ProtectedRoute>
```

---

## 📊 Gestion des Données

### Contexte `DataContext`

```typescript
const { 
  students, courses, academicRecords, courseEnrollments,
  addStudent, updateStudent, deleteStudent,
  addAcademicRecord, updateAcademicRecord, deleteAcademicRecord,
  addCourseEnrollment, deleteCourseEnrollment,
  // ... autres ressources
} = useData();
```

Toutes les données sont chargées au montage de l'application et mises en cache pour optimiser les performances.

---

## 🎯 Fonctionnalités Clés

### 1. Notes par Semestre
- Sélection S1 ou S2 lors de la saisie
- Calcul automatique des moyennes S1, S2, Générale
- Filtres par semestre
- Modification et suppression de notes

### 2. Inscription aux Cours
- Modal de gestion des étudiants par cours
- Recherche d'étudiants
- Ajout/retrait en un clic
- Pas de création automatique de note

### 3. Tableaux de Bord Dynamiques
- Admin : Vue d'ensemble complète
- Enseignant : Ses cours, étudiants, notes
- Étudiant : Notes, paiements, emploi du temps
- Mise à jour temps réel

### 4. Exports Multi-Format
- CSV : Export rapide
- Excel : Format structuré (XLSX)
- PDF : Certificats et documents

---

## 🔧 Configuration

### API Backend

Fichier `src/config/api.ts` :

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:8000/api',
  // ... endpoints
};
```

Pour la production, modifiez `BASE_URL` vers votre API déployée.

---

## 🎨 Personnalisation

### Thème TailwindCSS

Fichier `tailwind.config.js` :

```javascript
theme: {
  extend: {
    colors: {
      // Ajoutez vos couleurs personnalisées
    }
  }
}
```

### Notifications Toast

Fichier `src/main.tsx` :

```typescript
<Toaster 
  position="top-right"  // Position modifiable
  richColors 
  closeButton 
/>
```

---

## 🧪 Scripts Disponibles

```bash
npm run dev          # Développement (Vite)
npm run build        # Build production
npm run preview      # Prévisualiser le build
npm run lint         # Linter ESLint
```

---

## 📱 Responsive Design

L'application est entièrement responsive avec TailwindCSS :
- 📱 Mobile : Navigation adaptée
- 💻 Tablette : Grilles flexibles
- 🖥️ Desktop : Interface complète

---

## 🌟 Points Forts

- ✅ Interface moderne et intuitive
- ✅ Gestion complète des permissions
- ✅ Notifications toast élégantes
- ✅ Moyennes par semestre automatiques
- ✅ Exports CSV/Excel avancés
- ✅ Code TypeScript typé à 100%
- ✅ Composants réutilisables
- ✅ Performance optimisée (Context API)

---

## 🔗 Lien avec le Backend

Le frontend communique avec le backend Django via :
1. **Axios** : Client HTTP avec interceptors JWT
2. **Services** : Encapsulation des appels API
3. **Context** : État global synchronisé avec l'API
4. **Toast** : Notifications de succès/erreur

---

## 🆘 Dépannage Frontend

### Problème : "Failed to fetch"
- ✅ Vérifiez que le backend tourne sur `http://localhost:8000`
- ✅ Vérifiez les CORS dans `backend/config/settings.py`

### Problème : Token expiré
- Le refresh token est géré automatiquement
- Si problème persiste, déconnectez-vous et reconnectez-vous

### Problème : Données ne se chargent pas
- Ouvrez la console (F12)
- Vérifiez les logs de `DataContext`
- Vérifiez que l'API backend répond correctement

---

**Bon développement ! 🚀**
