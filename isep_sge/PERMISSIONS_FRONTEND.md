# 🔐 Permissions Frontend - ISEP SGE

## ✅ Permissions Implémentées

### Tableau Récapitulatif

| Ressource | Admin | Enseignant | Compta | Étudiant |
|-----------|-------|------------|--------|----------|
| **Étudiants** |  |  |  |  |
| - Voir la liste | ✅ | 👁️ Lecture seule | ❌ | ❌ |
| - Créer | ✅ | ❌ | ❌ | ❌ |
| - Modifier | ✅ | ❌ | ❌ | ❌ |
| - Supprimer | ✅ | ❌ | ❌ | ❌ |
| - Exporter | ✅ | ✅ | ❌ | ❌ |
| **Enseignants** |  |  |  |  |
| - Voir la liste | ✅ | 👁️ Lecture seule | ❌ | ❌ |
| - Créer | ✅ | ❌ | ❌ | ❌ |
| - Modifier | ✅ | ❌ | ❌ | ❌ |
| - Supprimer | ✅ | ❌ | ❌ | ❌ |
| **Cours** |  |  |  |  |
| - Voir la liste | ✅ | 👁️ Lecture seule | ❌ | ❌ |
| - Créer | ✅ | ❌ | ❌ | ❌ |
| - Modifier | ✅ | ❌ | ❌ | ❌ |
| - Supprimer | ✅ | ❌ | ❌ | ❌ |
| **Notes (Academic Records)** |  |  |  |  |
| - Voir la liste | ✅ | ✅ | ❌ | 👁️ Ses notes |
| - Ajouter une note | ✅ | ✅ | ❌ | ❌ |
| - Modifier une note | ✅ | ✅ | ❌ | ❌ |
| **Paiements** |  |  |  |  |
| - Voir la liste | ✅ | ❌ | ✅ | 👁️ Ses paiements |
| - Créer | ✅ | ❌ | ✅ | ❌ |
| **Inscriptions** |  |  |  |  |
| - Voir la liste | ✅ | ❌ | ❌ | 👁️ Ses inscriptions |
| - Créer | ✅ | ❌ | ❌ | ❌ |
| - Modifier | ✅ | ❌ | ❌ | ❌ |
| **Diplômes** |  |  |  |  |
| - Voir la liste | ✅ | 👁️ Lecture seule | ❌ | ❌ |
| - Créer | ✅ | ❌ | ❌ | ❌ |
| - Modifier | ✅ | ❌ | ❌ | ❌ |
| - Supprimer | ✅ | ❌ | ❌ | ❌ |
| - Générer PDF | ✅ | ✅ | ❌ | ❌ |
| **Notifications** |  |  |  |  |
| - Voir ses notifications | ✅ | ✅ | ✅ | ✅ |
| - Marquer comme lu | ✅ | ✅ | ✅ | ✅ |

---

## 🔧 Implémentation

### 1. Composants avec Permissions

#### StudentList.tsx
```typescript
const isAdmin = user?.role === 'admin';

// Bouton "Ajouter" visible seulement pour admin
{isAdmin && (
  <button onClick={() => setShowForm(true)}>
    Ajouter Étudiant
  </button>
)}

// Boutons Edit/Delete visibles seulement pour admin
{isAdmin && (
  <>
    <button onClick={() => handleEdit(student)}>Edit</button>
    <button onClick={() => handleDelete(student.id)}>Delete</button>
  </>
)}
```

#### TeacherList.tsx
```typescript
const isAdmin = user?.role === 'admin';

// Même principe que StudentList
```

#### CourseList.tsx
```typescript
const isAdmin = user?.role === 'admin';

// Boutons cachés pour non-admin
```

#### AcademicRecords.tsx
```typescript
const isAdmin = user?.role === 'admin';
const canAddGrades = isAdmin || user?.role === 'enseignant';

// Les enseignants PEUVENT ajouter des notes
{canAddGrades && (
  <button>Ajouter une note</button>
)}
```

#### PaymentList.tsx
```typescript
const canManagePayments = user?.role === 'admin' || user?.role === 'compta';

// Admin ET Compta peuvent gérer les paiements
{canManagePayments && (
  <button>Ajouter un Paiement</button>
)}
```

#### DiplomaList.tsx
```typescript
const isAdmin = user?.role === 'admin';

// Seulement admin peut créer/modifier/supprimer
// Mais tout le monde peut voir et générer les PDFs
```

---

## 🛡️ Sécurité à Plusieurs Niveaux

### Niveau 1 : Frontend (UI)
✅ **Boutons cachés** si pas les droits
- L'utilisateur ne voit même pas les boutons
- Interface adaptée au rôle

### Niveau 2 : Backend (API)
✅ **Permissions Django** - Déjà implémentées
- Même si quelqu'un essaie de forcer une requête
- Le backend refuse avec 403 Forbidden

### Exemple de Flux Sécurisé

```
Enseignant essaie de créer un étudiant
│
├─ Frontend → Bouton "Ajouter" est CACHÉ ✅
│
└─ Si il force la requête (console, Postman) :
   │
   └─ Backend → 403 Forbidden ✅
      "Permission denied. Admin only."
```

---

## 📝 Modifications Apportées

### Fichiers Modifiés

1. ✅ `src/components/Students/StudentList.tsx`
   - Boutons Créer/Modifier/Supprimer cachés pour non-admin
   
2. ✅ `src/components/Teachers/TeacherList.tsx`
   - Boutons Créer/Modifier/Supprimer cachés pour non-admin
   
3. ✅ `src/components/Courses/CourseList.tsx`
   - Boutons Créer/Modifier/Supprimer cachés pour non-admin
   
4. ✅ `src/components/Academic/AcademicRecords.tsx`
   - Bouton "Ajouter note" visible pour admin ET enseignants
   
5. ✅ `src/components/Payments/PaymentList.tsx`
   - Bouton "Ajouter" visible pour admin ET compta
   
6. ✅ `src/components/Diplomas/DiplomaList.tsx`
   - Boutons Créer/Modifier/Supprimer cachés pour non-admin
   
7. ✅ `src/components/Dashboard/AdminDashboard.tsx`
   - Correction des erreurs NaN (division par zéro)
   
8. ✅ `src/components/Dashboard/StudentDashboard.tsx`
   - Correction des erreurs NaN (moyennes, pourcentages)

### Nouveau Fichier

9. ✅ `src/utils/helpers.ts`
   - Fonctions utilitaires pour éviter les NaN
   - Fonctions de vérification des permissions

---

## 🐛 Corrections des NaN

### Problème
Quand il n'y a pas de données, les calculs produisent `NaN` :
```typescript
// ❌ AVANT
const average = students.reduce(...) / students.length;
// Si students.length = 0 → NaN

// ❌ AVANT
{averageGrade.toFixed(1)}
// Si NaN → "NaN"
```

### Solution
```typescript
// ✅ APRÈS
const average = students.length > 0 
  ? students.reduce(...) / students.length 
  : 0;

// ✅ APRÈS
{isNaN(averageGrade) ? 'N/A' : `${averageGrade.toFixed(1)}/20`}
```

### Cas Corrigés

1. **AdminDashboard**
   - ✅ Moyenne générale → Affiche "N/A" si pas d'étudiants
   - ✅ Taux de réussite → Affiche "N/A" si pas d'étudiants

2. **StudentDashboard**
   - ✅ Moyenne générale → "N/A" si pas de notes
   - ✅ Barre de progression paiement → 0% si pas d'inscription

3. **Tous les calculs de pourcentages**
   - ✅ Vérification `> 0` avant division

---

## 🎯 Cas d'Usage

### Scénario 1 : Enseignant se connecte

**Ce qu'il voit** :
- ✅ Liste des étudiants (lecture seule)
- ✅ Liste des enseignants (lecture seule)
- ✅ Liste des cours (lecture seule)
- ✅ Peut AJOUTER des notes
- ❌ Pas de bouton "Ajouter Étudiant"
- ❌ Pas de boutons Modifier/Supprimer

**Ce qu'il peut faire** :
- ✅ Consulter les données
- ✅ Ajouter/Modifier des notes
- ✅ Exporter (si disponible)
- ❌ Créer/Modifier/Supprimer des ressources

### Scénario 2 : Comptable se connecte

**Ce qu'il voit** :
- ✅ Liste des paiements
- ✅ Peut AJOUTER des paiements
- ✅ Rapports financiers
- ❌ Pas accès aux étudiants/enseignants/cours

**Ce qu'il peut faire** :
- ✅ Gérer les paiements
- ✅ Voir les factures
- ✅ Générer des rapports financiers
- ❌ Modifier les autres ressources

### Scénario 3 : Étudiant se connecte

**Ce qu'il voit** :
- ✅ Son profil
- ✅ Ses notes
- ✅ Ses paiements
- ✅ Son emploi du temps
- ❌ Pas les autres étudiants
- ❌ Aucun bouton de modification

**Ce qu'il peut faire** :
- ✅ Consulter ses propres données
- ✅ Télécharger ses documents
- ❌ Rien modifier

### Scénario 4 : Admin se connecte

**Ce qu'il voit** :
- ✅ **TOUT**

**Ce qu'il peut faire** :
- ✅ **TOUT** (CRUD complet sur toutes les ressources)

---

## 🧪 Tester les Permissions

### Test 1 : Connexion Enseignant

1. Créez un enseignant dans Django admin
2. Créez un User avec `role='enseignant'`
3. Connectez-vous avec cet utilisateur
4. Vérifiez :
   - ❌ Pas de bouton "Ajouter Étudiant"
   - ❌ Pas de boutons Edit/Delete sur les étudiants
   - ✅ Bouton "Ajouter une note" visible

### Test 2 : Connexion Admin

1. Connectez-vous avec le superuser
2. Vérifiez :
   - ✅ Tous les boutons visibles
   - ✅ Peut tout créer/modifier/supprimer

---

## 💡 Bonnes Pratiques

### Frontend
- ✅ Cacher les boutons si pas les droits
- ✅ Meilleure UX (utilisateur ne voit pas ce qu'il ne peut pas faire)
- ✅ Évite les erreurs 403

### Backend
- ✅ Toujours vérifier les permissions côté serveur
- ✅ Ne JAMAIS faire confiance au frontend seul
- ✅ Double couche de sécurité

### Les Deux Ensemble
- ✅ Frontend : Cache les boutons
- ✅ Backend : Refuse les requêtes non autorisées
- ✅ = Sécurité maximale 🛡️

---

## 🔧 Comment Ajouter une Nouvelle Permission

### Exemple : Seuls les admins peuvent exporter Excel

```typescript
// Dans le composant
const { user } = useAuth();
const isAdmin = user?.role === 'admin';

// Dans le JSX
{isAdmin && (
  <button onClick={exportToExcel}>
    Exporter Excel
  </button>
)}
```

### Exemple : Admin OU Enseignant peuvent...

```typescript
const canDoThis = user?.role === 'admin' || user?.role === 'enseignant';

{canDoThis && (
  <button>Action</button>
)}
```

---

## 📋 Checklist de Vérification

### Pour Chaque Composant :

- [ ] Importer `useAuth`
- [ ] Récupérer `user`
- [ ] Définir les permissions (`isAdmin`, `canAddGrades`, etc.)
- [ ] Entourer les boutons d'action avec `{isAdmin && ...}`
- [ ] Tester avec différents rôles

---

## 🚨 Erreurs Corrigées

### Erreur NaN

**Avant** :
```typescript
const average = students.reduce(...) / students.length;
// students.length = 0 → NaN

{average.toFixed(1)}  // "NaN"
```

**Après** :
```typescript
const average = students.length > 0 
  ? students.reduce(...) / students.length 
  : 0;

{isNaN(average) ? 'N/A' : average.toFixed(1)}  // "N/A"
```

### Cas Corrigés

1. ✅ AdminDashboard - Moyenne générale
2. ✅ AdminDashboard - Taux de réussite
3. ✅ StudentDashboard - Moyenne générale
4. ✅ StudentDashboard - Pourcentage paiement
5. ✅ Tous les calculs de division

---

## 🎯 Résultat Final

### Interface Adaptée au Rôle

**Admin** :
```
[ Tableau de bord ]
[ Étudiants ] ← Avec boutons Ajouter/Modifier/Supprimer
[ Enseignants ] ← Avec boutons Ajouter/Modifier/Supprimer
[ Cours ] ← Avec boutons Ajouter/Modifier/Supprimer
[ Notes ] ← Peut ajouter
[ Paiements ] ← Peut ajouter
```

**Enseignant** :
```
[ Tableau de bord ]
[ Mes cours ]
[ Mes étudiants ]
[ Saisie des notes ] ← Peut ajouter ✅
[ Étudiants ] ← Lecture seule (pas de boutons)
```

**Étudiant** :
```
[ Tableau de bord ]
[ Mon profil ]
[ Mes notes ] ← Lecture seule
[ Mes paiements ] ← Lecture seule
[ Documents ]
[ Emploi du temps ]
```

**Comptable** :
```
[ Tableau de bord ]
[ Paiements ] ← Peut ajouter ✅
[ Factures ]
[ Rapports financiers ]
```

---

## ✅ Validation

Pour vérifier que tout fonctionne :

1. **Connectez-vous en tant qu'admin**
   - Tous les boutons doivent être visibles

2. **Connectez-vous en tant qu'enseignant**
   - Boutons Créer/Modifier/Supprimer CACHÉS
   - SAUF pour "Ajouter une note"

3. **Essayez de créer un étudiant en enseignant**
   - Bouton invisible dans l'UI ✅
   - Si vous forcez la requête → Backend refuse avec 403 ✅

---

## 🔐 Sécurité

### Double Protection

1. **Frontend** : Interface adaptée
   ```typescript
   {isAdmin && <button>Supprimer</button>}
   ```

2. **Backend** : Permission classes Django
   ```python
   permission_classes = [IsAuthenticated, IsAdmin]
   ```

### Pourquoi les Deux ?

- **Frontend seul** : Peut être contourné (console, inspection)
- **Backend seul** : Mauvaise UX (utilisateur voit des boutons qu'il ne peut pas utiliser)
- **Les deux ensemble** : Parfait ! 🎯

---

## 📚 Utilisation dans le Code

```typescript
// Importer useAuth
import { useAuth } from '../../contexts/AuthContext';

// Dans le composant
const { user } = useAuth();

// Vérifier le rôle
const isAdmin = user?.role === 'admin';
const isTeacher = user?.role === 'enseignant';
const isCompta = user?.role === 'compta';

// Permissions combinées
const canEdit = isAdmin;
const canAddGrades = isAdmin || isTeacher;
const canManagePayments = isAdmin || isCompta;

// Dans le JSX
{canEdit && <button>Modifier</button>}
{canAddGrades && <button>Ajouter Note</button>}
```

---

**Permissions et corrections NaN implémentées avec succès !** ✅

Maintenant :
- ✅ Pas d'erreurs NaN si pas de données
- ✅ Interface adaptée selon le rôle
- ✅ Sécurité frontend + backend
- ✅ Meilleure UX pour tous les utilisateurs

