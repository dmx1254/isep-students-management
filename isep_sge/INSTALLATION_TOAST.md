# 📦 Installation de Sonner (Toast Notifications)

## 🎯 Pourquoi Sonner ?

**Sonner** est une bibliothèque moderne de notifications toast pour React :
- ✨ Design élégant et moderne
- 🎨 Support des couleurs riches
- 🔔 Sons optionnels
- 📱 Responsive
- ⚡ Léger et performant

---

## 📦 Installation

### Commande à exécuter

```bash
cd isep_sge
npm install sonner
```

---

## ✅ Ce qui a été configuré

### 1. **Toaster ajouté dans `main.tsx`**

Le composant Toaster a été ajouté pour afficher les notifications :

```typescript
import { Toaster } from 'sonner';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Toaster position="top-right" richColors closeButton />
  </StrictMode>,
);
```

### 2. **LoginForm mis à jour**

Les erreurs sont maintenant affichées dans des toasts :

```typescript
import { toast } from 'sonner';

// Succès
toast.success('Connexion réussie !', {
  description: `Bienvenue ${email}`,
});

// Erreur
toast.error('Erreur de connexion', {
  description: errorMessage,
});
```

---

## 🎨 Types de Toasts Disponibles

Vous pouvez utiliser :

```typescript
import { toast } from 'sonner';

// Succès ✅
toast.success('Titre', { description: 'Message détaillé' });

// Erreur ❌
toast.error('Titre', { description: 'Message d\'erreur' });

// Info ℹ️
toast.info('Titre', { description: 'Information' });

// Warning ⚠️
toast.warning('Titre', { description: 'Avertissement' });

// Loading 🔄
const toastId = toast.loading('Chargement...');
// Plus tard :
toast.success('Terminé !', { id: toastId });

// Custom avec action
toast('Nouveau message', {
  description: 'Vous avez un nouveau message',
  action: {
    label: 'Voir',
    onClick: () => console.log('Action clicked')
  }
});
```

---

## 🔧 Configuration Avancée

### Position
```typescript
<Toaster position="top-right" />
// Options: top-left, top-center, top-right, 
//          bottom-left, bottom-center, bottom-right
```

### Durée
```typescript
toast.success('Message', { duration: 5000 }); // 5 secondes
```

### Avec bouton de fermeture
```typescript
<Toaster closeButton />
```

### Couleurs riches
```typescript
<Toaster richColors />
```

---

## 📋 Utilisation dans le Projet

### Exemples déjà implémentés

#### 1. Connexion (LoginForm.tsx)
```typescript
✅ Succès : "Connexion réussie !"
❌ Erreur : "Erreur de connexion" + message détaillé
```

### Où ajouter des toasts ?

#### Recommandations :

1. **DataContext** - Lors des opérations CRUD
   ```typescript
   // Après création d'un étudiant
   toast.success('Étudiant créé', { 
     description: `${student.prenom} ${student.nom} a été ajouté` 
   });
   ```

2. **PaymentForm** - Validation de paiement
   ```typescript
   toast.success('Paiement confirmé', { 
     description: `${montant} CFA enregistré` 
   });
   ```

3. **AcademicRecords** - Ajout de notes
   ```typescript
   toast.success('Note enregistrée', { 
     description: `${note}/20 pour ${courseName}` 
   });
   ```

4. **Erreurs réseau**
   ```typescript
   toast.error('Erreur réseau', { 
     description: 'Vérifiez votre connexion internet' 
   });
   ```

---

## 🎯 Avantages vs Alert/Modal

| Critère | Toast (Sonner) | Alert natif | Modal |
|---------|----------------|-------------|-------|
| UX | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Non-bloquant | ✅ | ❌ | ❌ |
| Élégant | ✅ | ❌ | ✅ |
| Empilable | ✅ | ❌ | ❌ |
| Animation | ✅ | ❌ | ✅ |

---

## 🚀 Pour Commencer

1. Installez sonner :
   ```bash
   cd isep_sge
   npm install sonner
   ```

2. Testez la connexion :
   - Lancez le backend
   - Lancez le frontend
   - Essayez de vous connecter
   - Vous verrez un toast de succès ou d'erreur ! 🎉

---

## 📚 Documentation

Documentation officielle : [sonner.emilkowal.ski](https://sonner.emilkowal.ski/)

Exemples interactifs disponibles sur le site.

---

**Les toasts sont maintenant configurés dans votre application !** 🎉

