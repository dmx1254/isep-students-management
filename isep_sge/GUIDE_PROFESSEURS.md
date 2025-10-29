# 👨‍🏫 Guide de Gestion des Professeurs

## ✅ Fonctionnalités Implémentées

### 1. Création d'un Professeur avec Compte Utilisateur

Quand un **administrateur** crée un professeur :
1. ✅ Remplit les informations (nom, prénom, email, etc.)
2. ✅ Définit un **mot de passe** pour le compte
3. ✅ Le système crée **automatiquement** :
   - Un compte utilisateur avec rôle "Enseignant"
   - Un profil professeur lié au compte

### 2. Permissions de Modification

| Action | Admin | Professeur (lui-même) | Autre Professeur |
|--------|-------|----------------------|------------------|
| Voir la liste | ✅ | ✅ | ✅ |
| Créer | ✅ | ❌ | ❌ |
| Modifier SES données | ✅ | ✅ | ❌ |
| Modifier d'autres profs | ✅ | ❌ | ❌ |
| Supprimer | ✅ | ❌ | ❌ |

---

## 📝 Flux de Création d'un Professeur

### Étape par Étape (Admin)

1. **Aller dans "Enseignants"**
2. **Cliquer sur "Ajouter Enseignant"**
3. **Remplir le formulaire** :
   - Nom : `KANE`
   - Prénom : `Ibrahim`
   - Email : `ibrahim.kane@isep.edu`
   - Téléphone : `+221775000001`
   - Spécialité : `Mécanique Automobile`
   - Matières : `Mécanique générale, Thermodynamique`
   - Salaire : `650000` (optionnel)
   - Date d'embauche : `2020-09-01`
   - **Mot de passe** : `prof123` (nouveau !)
   - **Confirmer mot de passe** : `prof123` (nouveau !)
4. **Cliquer "Enregistrer"**

### Ce qui se passe en coulisses

```
1. Frontend valide le formulaire
   ↓
2. Création du compte utilisateur :
   POST /api/users/
   {
     "email": "ibrahim.kane@isep.edu",
     "nom": "KANE",
     "prenom": "Ibrahim",
     "role": "enseignant",
     "password": "prof123"
   }
   ↓
3. Création du profil enseignant :
   POST /api/teachers/
   {
     "nom": "KANE",
     "prenom": "Ibrahim",
     "email": "ibrahim.kane@isep.edu",
     ...autres infos...
   }
   ↓
4. Backend lie automatiquement le User au Teacher
   ↓
5. Toast de succès ✅
```

---

## 🔐 Connexion du Professeur

Une fois créé, le professeur peut se connecter :

1. **Ouvrir l'application** : `http://localhost:5173/`
2. **Sélectionner le rôle** : Enseignant
3. **Email** : `ibrahim.kane@isep.edu`
4. **Mot de passe** : `prof123` (celui défini à la création)
5. **Se connecter**

✅ Il verra son tableau de bord enseignant !

---

## ✏️ Modification des Données

### Par le Professeur Lui-Même

Le professeur peut modifier **ses propres informations** :

1. **Aller dans "Enseignants"** (via le menu ou page dédiée)
2. **Trouver sa ligne** dans le tableau
3. **Cliquer sur le bouton Edit** (🖊️ vert)
4. **Modifier** : téléphone, spécialité, matières, etc.
5. **Sauvegarder**

✅ Toast : "Enseignant modifié"

**Il NE PEUT PAS** :
- ❌ Modifier d'autres enseignants
- ❌ Se supprimer
- ❌ Créer de nouveaux enseignants

### Par l'Administrateur

L'admin peut modifier **n'importe quel enseignant** :

1. **Liste des enseignants**
2. **Cliquer Edit** sur n'importe quel prof
3. **Modifier** toutes les informations
4. **Sauvegarder**

L'admin peut aussi **supprimer** (bouton 🗑️ rouge).

---

## 🔒 Validation des Permissions

### Frontend (Interface)

```typescript
// Dans TeacherList.tsx

const canEdit = (teacher: Teacher) => {
  if (isAdmin) return true; // Admin peut tout modifier
  // Enseignant peut modifier ses propres données
  return user?.role === 'enseignant' && user?.email === teacher.email;
};

// Dans le JSX
{canEdit(teacher) && (
  <button onClick={() => handleEdit(teacher)}>
    <Edit size={16} />
  </button>
)}

// Supprimer : Seulement Admin
{isAdmin && (
  <button onClick={() => handleDelete(teacher.id)}>
    <Trash2 size={16} />
  </button>
)}
```

### Backend (Sécurité)

Le backend Django vérifie aussi :
```python
# Dans api/permissions.py
class IsAdminOrOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return False
```

---

## 🎯 Cas d'Usage

### Scénario 1 : Admin crée un professeur

```
Admin → Formulaire
  ├─ Nom: KANE
  ├─ Prénom: Ibrahim
  ├─ Email: ibrahim.kane@isep.edu
  ├─ Password: prof123
  └─ Enregistrer
     ↓
  Backend crée :
  ├─ User (email: ibrahim.kane@isep.edu, role: enseignant)
  └─ Teacher (lié au User)
     ↓
  ✅ Le prof peut maintenant se connecter !
```

### Scénario 2 : Professeur modifie ses données

```
Professeur Ibrahim connecté
  ↓
Va dans "Enseignants"
  ↓
Voit UNIQUEMENT le bouton Edit sur SA ligne
  ↓
Clique Edit
  ↓
Modifie téléphone : +221775000002
  ↓
Sauvegarde
  ↓
✅ Toast : "Enseignant modifié"
```

### Scénario 3 : Professeur essaie de supprimer

```
Professeur Ibrahim
  ↓
Va dans "Enseignants"
  ↓
❌ Pas de bouton "Supprimer" visible
  ↓
S'il force la requête dans la console :
  ↓
Backend → 403 Forbidden
❌ "Permission denied"
```

---

## 🔧 Modifications du Backend Nécessaires

Pour que le professeur puisse se connecter ET modifier ses données, assurez-vous que dans le backend :

### 1. Lier User et Teacher

Dans `backend/api/models.py`, le Teacher doit avoir :
```python
class Teacher(models.Model):
    user = models.OneToOneField(
        User, 
        on_delete=models.CASCADE, 
        null=True, 
        blank=True, 
        related_name='teacher_profile'
    )
    # ... autres champs
```

### 2. Créer le lien automatiquement

Lors de la création d'un Teacher via l'API, lier au User :

```python
# Dans api/serializers.py - TeacherSerializer
def create(self, validated_data):
    email = validated_data.get('email')
    # Chercher si un User existe avec cet email
    user = User.objects.filter(email=email, role='enseignant').first()
    if user:
        validated_data['user'] = user
    teacher = super().create(validated_data)
    return teacher
```

### 3. Permission de modification

Dans `backend/api/views.py` - `TeacherViewSet` :

```python
def get_permissions(self):
    if self.action in ['update', 'partial_update']:
        # Admin OU propriétaire peut modifier
        return [IsAuthenticated(), IsAdminOrOwner()]
    elif self.action == 'destroy':
        # Seul admin peut supprimer
        return [IsAuthenticated(), IsAdmin()]
    return super().get_permissions()
```

---

## 📋 Checklist de Test

### Test en tant qu'Admin

- [ ] Créer un enseignant avec mot de passe
- [ ] Vérifier le toast de succès
- [ ] Vérifier que l'enseignant apparaît dans la liste
- [ ] Modifier n'importe quel enseignant
- [ ] Supprimer un enseignant (bouton visible)

### Test en tant qu'Enseignant

- [ ] Se connecter avec le compte créé
- [ ] Aller dans "Enseignants"
- [ ] Vérifier : bouton Edit visible SEULEMENT sur sa ligne
- [ ] Modifier ses propres données
- [ ] Vérifier : pas de bouton "Ajouter Enseignant"
- [ ] Vérifier : pas de bouton "Supprimer" nulle part

### Test de Sécurité

- [ ] Enseignant essaie de modifier un autre enseignant
  - Frontend : Bouton Edit invisible ✅
  - Backend : 403 si requête forcée ✅

- [ ] Enseignant essaie de supprimer
  - Frontend : Bouton invisible ✅
  - Backend : 403 si requête forcée ✅

---

## 🎨 Interface Utilisateur

### Vue Admin

```
Enseignants Liste
┌─────────────────────────────────────────────────┐
│ [+ Ajouter Enseignant]  [Exporter]             │
├─────────────────────────────────────────────────┤
│ Nom         | Spécialité  | Actions            │
├─────────────────────────────────────────────────┤
│ KANE Ibrahim| Mécanique   | [🖊️] [🗑️]        │
│ FALL Aïssa  | Informatique| [🖊️] [🗑️]        │
└─────────────────────────────────────────────────┘
```

### Vue Enseignant

```
Enseignants Liste
┌─────────────────────────────────────────────────┐
│                                   [Exporter]    │
├─────────────────────────────────────────────────┤
│ Nom         | Spécialité  | Actions            │
├─────────────────────────────────────────────────┤
│ KANE Ibrahim| Mécanique   | [🖊️]              │← SES données
│ FALL Aïssa  | Informatique|                    │← Autre prof
└─────────────────────────────────────────────────┘
```

---

## 💾 Données Sauvegardées

### Lors de la Création

**User créé** :
```json
{
  "email": "ibrahim.kane@isep.edu",
  "nom": "KANE",
  "prenom": "Ibrahim",
  "role": "enseignant",
  "password": "[haché]"
}
```

**Teacher créé** :
```json
{
  "nom": "KANE",
  "prenom": "Ibrahim",
  "email": "ibrahim.kane@isep.edu",
  "telephone": "+221775000001",
  "specialite": "Mécanique Automobile",
  "matieres": ["Mécanique générale", "Thermodynamique"],
  "salaire": 650000,
  "date_embauche": "2020-09-01",
  "user": "[ID du User créé]"
}
```

---

## 🔑 Récupération de Mot de Passe

Si un professeur oublie son mot de passe :

### Option 1 : Via Admin Django
```bash
cd backend
python manage.py shell

>>> from api.models import User
>>> user = User.objects.get(email='ibrahim.kane@isep.edu')
>>> user.set_password('nouveau_password')
>>> user.save()
>>> exit()
```

### Option 2 : Commande Django
```bash
python manage.py changepassword ibrahim.kane@isep.edu
```

---

## ✨ Résumé

### Pour Créer un Professeur

✅ Admin remplit le formulaire + **mot de passe**  
✅ Backend crée User + Teacher  
✅ Professeur peut se connecter  
✅ Toast de succès avec détails  

### Pour Modifier

✅ **Admin** → Peut modifier tous les professeurs  
✅ **Professeur** → Peut modifier UNIQUEMENT ses propres données  
✅ Bouton Edit visible selon les droits  

### Pour Supprimer

✅ **Admin** → Bouton visible  
❌ **Professeur** → Bouton invisible (même pour ses propres données)  
🛡️ Sécurité backend vérifie aussi  

---

**Les professeurs ont maintenant des comptes et peuvent gérer leurs propres informations !** 🎉

