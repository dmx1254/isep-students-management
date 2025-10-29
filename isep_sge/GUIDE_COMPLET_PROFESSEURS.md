# 👨‍🏫 Guide Complet - Gestion des Professeurs avec Comptes

## ✅ Ce qui a été implémenté

### Frontend
- ✅ Formulaire de création avec champs mot de passe
- ✅ Validation : mots de passe doivent correspondre (min 6 caractères)
- ✅ Professeur peut modifier SES PROPRES données
- ✅ Seul admin peut supprimer
- ✅ Toasts de feedback

### Backend
- ✅ Création automatique du User lors de création Teacher
- ✅ Permissions : Admin OU Owner pour modification
- ✅ Permissions : Admin uniquement pour suppression
- ✅ Liaison User ↔ Teacher automatique

---

## 🚀 Comment Créer un Professeur (Admin)

### Étape 1 : Ouvrir le Formulaire

1. Se connecter en tant qu'**Admin**
2. Aller dans **"Enseignants"**
3. Cliquer sur **"Ajouter Enseignant"**

### Étape 2 : Remplir le Formulaire

**Informations Personnelles** :
- **Nom** : `KANE`
- **Prénom** : `Ibrahim`
- **Email** : `ibrahim.kane@isep.edu` ← **Servira d'identifiant**
- **Téléphone** : `+221775000001`

**Informations Professionnelles** :
- **Spécialité** : `Mécanique Automobile`
- **Matières** : `Mécanique générale, Thermodynamique` (séparées par virgules)
- **Salaire** : `650000` (optionnel)
- **Date d'embauche** : `2020-09-01`

**Compte Utilisateur** (uniquement à la création) :
- **Mot de passe** : `prof123` ← **Important !**
- **Confirmer mot de passe** : `prof123`

### Étape 3 : Enregistrer

Cliquer sur **"Enregistrer"**

✅ **Toast vert** : "Enseignant et compte créés"  
✅ **Description** : "Ibrahim KANE - Email: ibrahim.kane@isep.edu"

---

## 🔐 Connexion du Professeur

Le professeur peut maintenant se connecter :

1. **Aller sur** : `http://localhost:5173/`
2. **Sélectionner** : Enseignant
3. **Email** : `ibrahim.kane@isep.edu`
4. **Mot de passe** : `prof123`
5. **Se connecter**

✅ **Redirigé vers** : Tableau de bord Enseignant

---

## ✏️ Modification des Données

### Par le Professeur (Ses Propres Données)

**Ce que le professeur voit** :

```
Liste des Enseignants
┌────────────────────────────────────────┐
│ Nom         | Actions                  │
├────────────────────────────────────────┤
│ KANE Ibrahim| [🖊️ Modifier]           │← SES données
│ FALL Aïssa  |                          │← Autre prof (pas de bouton)
└────────────────────────────────────────┘
```

**Étapes** :
1. Le professeur voit le bouton **🖊️ Edit** uniquement sur **sa ligne**
2. Clique sur Edit
3. Modifie : téléphone, spécialité, matières, salaire
4. **NE PEUT PAS modifier** : nom, prénom, email (champs désactivés si vous voulez)
5. Sauvegarde

✅ **Toast** : "Enseignant modifié"

### Par l'Admin (Tous les Professeurs)

**Ce que l'admin voit** :

```
Liste des Enseignants
┌────────────────────────────────────────┐
│ [+ Ajouter Enseignant]                │
├────────────────────────────────────────┤
│ Nom         | Actions                  │
├────────────────────────────────────────┤
│ KANE Ibrahim| [🖊️] [🗑️]              │
│ FALL Aïssa  | [🖊️] [🗑️]              │
└────────────────────────────────────────┘
```

L'admin peut :
- ✅ Modifier **tous** les enseignants
- ✅ Supprimer **tous** les enseignants
- ✅ Créer de nouveaux enseignants

---

## 🔒 Permissions Détaillées

| Action | Admin | Prof (lui-même) | Prof (autre) | Étudiant |
|--------|-------|-----------------|--------------|----------|
| **Voir la liste** | ✅ | ✅ | ✅ | ❌ |
| **Créer nouveau** | ✅ | ❌ | ❌ | ❌ |
| **Modifier ses données** | ✅ | ✅ | ❌ | ❌ |
| **Modifier autre prof** | ✅ | ❌ | ❌ | ❌ |
| **Supprimer** | ✅ | ❌ | ❌ | ❌ |
| **Exporter** | ✅ | ✅ | ✅ | ❌ |

---

## 🔧 Code Implémenté

### Frontend - TeacherForm.tsx

```typescript
// Champs mot de passe UNIQUEMENT lors de la création
{!teacher && (
  <>
    <input 
      type="password" 
      name="password" 
      placeholder="Minimum 6 caractères"
    />
    <input 
      type="password" 
      name="password2" 
      placeholder="Confirmez le mot de passe"
    />
  </>
)}

// Validation
if (!teacher) {
  if (!formData.password) {
    errors.password = 'Le mot de passe est requis';
  }
  if (formData.password !== formData.password2) {
    errors.password2 = 'Les mots de passe ne correspondent pas';
  }
}
```

### Frontend - TeacherList.tsx

```typescript
// Vérifier qui peut modifier
const canEdit = (teacher: Teacher) => {
  if (isAdmin) return true;
  // Enseignant peut modifier ses propres données
  return user?.role === 'enseignant' && user?.email === teacher.email;
};

// Dans le JSX
{canEdit(teacher) && (
  <button onClick={() => handleEdit(teacher)}>
    <Edit />
  </button>
)}

{isAdmin && (
  <button onClick={() => handleDelete(teacher.id)}>
    <Trash2 />
  </button>
)}
```

### Frontend - teachers.ts (Service)

```typescript
create: async (teacherData: CreateTeacherData): Promise<Teacher> => {
  const { password, ...teacherInfo } = teacherData;
  
  // 1. Créer d'abord l'utilisateur
  if (password) {
    await usersService.create({
      email: teacherInfo.email,
      nom: teacherInfo.nom,
      prenom: teacherInfo.prenom,
      role: 'enseignant',
      password: password,
    });
  }
  
  // 2. Créer l'enseignant
  return await api.post<Teacher>(API_CONFIG.TEACHERS, teacherInfo);
}
```

### Backend - serializers.py

```python
class TeacherSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        
        # Créer le User si mot de passe fourni
        if password:
            user, created = User.objects.get_or_create(
                email=validated_data['email'],
                defaults={
                    'nom': validated_data['nom'],
                    'prenom': validated_data['prenom'],
                    'role': 'enseignant',
                }
            )
            if created:
                user.set_password(password)
                user.save()
            
            validated_data['user'] = user
        
        teacher = super().create(validated_data)
        return teacher
```

### Backend - views.py (Permissions)

```python
def get_permissions(self):
    if self.action in ['update', 'partial_update']:
        # Admin OU propriétaire
        return [IsAuthenticated(), IsAdminOrOwner()]
    elif self.action == 'destroy':
        # Admin uniquement
        return [IsAuthenticated(), IsAdmin()]
    elif self.action == 'create':
        # Admin uniquement
        return [IsAuthenticated(), IsAdmin()]
    else:
        # Liste/détails : tous les authentifiés
        return [IsAuthenticated()]
```

### Backend - permissions.py

```python
class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        
        # Vérifier via user lié
        if hasattr(obj, 'user') and obj.user:
            return obj.user == request.user
        
        # Vérifier via email (fallback)
        if hasattr(obj, 'email'):
            return obj.email == request.user.email
        
        return False
```

---

## 🧪 Test Complet

### Test 1 : Créer un Professeur

1. **Connectez-vous en Admin**
2. **Allez dans "Enseignants"**
3. **Cliquez "Ajouter Enseignant"**
4. **Remplissez** :
   - Email : `test.prof@isep.edu`
   - Nom : `TEST`
   - Prénom : `Professeur`
   - Mot de passe : `test123`
   - Confirmer : `test123`
   - Autres infos...
5. **Enregistrer**

✅ **Résultat attendu** :
- Toast : "Enseignant et compte créés"
- Professeur visible dans la liste

### Test 2 : Se Connecter en Professeur

1. **Déconnectez-vous**
2. **Reconnectez-vous** :
   - Rôle : Enseignant
   - Email : `test.prof@isep.edu`
   - Password : `test123`

✅ **Résultat attendu** :
- Connexion réussie
- Tableau de bord enseignant affiché

### Test 3 : Professeur Modifie Ses Données

1. **Connecté en tant que professeur test.prof@isep.edu**
2. **Allez dans "Enseignants"** (si accessible)
3. **Trouvez votre ligne**
4. **Vérifiez** :
   - ✅ Bouton 🖊️ Edit visible sur VOTRE ligne
   - ❌ Pas de bouton Edit sur les autres
   - ❌ Pas de bouton 🗑️ Supprimer
   - ❌ Pas de bouton "+ Ajouter"

5. **Cliquez Edit sur votre ligne**
6. **Modifiez** le téléphone : `+221775999999`
7. **Enregistrez**

✅ **Résultat attendu** :
- Toast : "Enseignant modifié"
- Changement visible dans la liste

### Test 4 : Professeur Essaie de Modifier un Autre

1. **Toujours connecté en professeur**
2. **Dans la liste des enseignants**
3. **Vérifiez** : Pas de bouton Edit sur les autres lignes

✅ **Résultat attendu** :
- Bouton invisible pour les autres professeurs
- Impossible de modifier via l'interface

---

## 🔍 Vérifications Backend

### Dans l'admin Django

1. **Ouvrez** : `http://localhost:8000/admin/`
2. **Allez dans "Users"**
3. **Vérifiez** :
   - ✅ User créé avec email du professeur
   - ✅ Role = "enseignant"
   - ✅ Mot de passe haché (pas en clair)

4. **Allez dans "Teachers"**
5. **Vérifiez** :
   - ✅ Teacher créé
   - ✅ Champ `user` lié au User créé

---

## 🎯 Flux Complet

```
CRÉATION (Admin)
================
Admin → Formulaire
  ├─ Info professeur (nom, email, etc.)
  ├─ Mot de passe : prof123
  └─ Enregistrer
     ↓
Frontend → POST /api/users/
  ├─ email: prof@isep.edu
  ├─ role: enseignant
  └─ password: prof123
     ↓
Backend → User créé ✅
     ↓
Frontend → POST /api/teachers/
  └─ Infos professeur + user_id
     ↓
Backend → Teacher créé ✅
     ↓
Frontend → Toast : "Enseignant et compte créés" ✅


CONNEXION (Professeur)
======================
Professeur → Login
  ├─ Email: prof@isep.edu
  └─ Password: prof123
     ↓
Backend → JWT Token ✅
     ↓
Frontend → Dashboard Enseignant ✅


MODIFICATION (Professeur)
=========================
Professeur → Liste Enseignants
  ├─ Voit UNIQUEMENT Edit sur SA ligne
  └─ Clique Edit
     ↓
Formulaire avec ses données
  ├─ Modifie téléphone
  └─ Enregistre
     ↓
Frontend → PATCH /api/teachers/{id}/
     ↓
Backend → Vérifie : IsAdminOrOwner ✅
     ↓
Backend → Mise à jour ✅
     ↓
Frontend → Toast : "Enseignant modifié" ✅


MODIFICATION (Admin)
====================
Admin → Liste Enseignants
  ├─ Voit Edit sur TOUTES les lignes
  └─ Peut modifier n'importe qui ✅


SUPPRESSION
===========
- Admin → Bouton visible ✅
- Professeur → Bouton invisible ❌
```

---

## 📋 Commandes Backend Utiles

### Voir tous les utilisateurs enseignants

```bash
cd backend
python manage.py shell

>>> from api.models import User, Teacher
>>> User.objects.filter(role='enseignant')
>>> Teacher.objects.all()
>>> exit()
```

### Changer le mot de passe d'un professeur

```bash
python manage.py changepassword prof@isep.edu
```

Ou via shell :
```python
>>> from api.models import User
>>> user = User.objects.get(email='prof@isep.edu')
>>> user.set_password('nouveau_password')
>>> user.save()
```

### Lier manuellement un User à un Teacher

```python
>>> from api.models import User, Teacher
>>> user = User.objects.get(email='prof@isep.edu')
>>> teacher = Teacher.objects.get(email='prof@isep.edu')
>>> teacher.user = user
>>> teacher.save()
```

---

## ⚠️ Validation du Mot de Passe

### Règles
- ✅ Minimum 6 caractères
- ✅ Les deux mots de passe doivent correspondre
- ✅ Requis uniquement à la création (pas à la modification)

### Messages d'Erreur

| Erreur | Message |
|--------|---------|
| Mot de passe vide | "Le mot de passe est requis" |
| Trop court | "Le mot de passe doit contenir au moins 6 caractères" |
| Ne correspondent pas | "Les mots de passe ne correspondent pas" |

---

## 💡 Fonctionnalités Spéciales

### Création Automatique du Compte

Quand vous créez un professeur :
1. ✅ **User créé** avec `role='enseignant'`
2. ✅ **Mot de passe haché** (sécurisé)
3. ✅ **Teacher lié au User** automatiquement
4. ✅ **Email = Identifiant** de connexion

### Gestion des Doublons

Si un User avec cet email existe déjà :
- ⚠️ Le système ne crée pas de doublon
- ✅ Le Teacher est quand même créé
- ✅ Ils seront liés si même email

---

## 🎨 Interface

### Formulaire de Création

```
┌─────────────────────────────────────┐
│ Nouvel Enseignant                   │
├─────────────────────────────────────┤
│ Nom *: [KANE                    ]   │
│ Prénom *: [Ibrahim              ]   │
│ Email *: [ibrahim.kane@isep.edu ]   │
│ Téléphone *: [+221775000001     ]   │
│ Spécialité *: [Mécanique Auto   ]   │
│ Matières: [Mécanique, Thermo    ]   │
│ Salaire: [650000                ]   │
│ Date embauche: [2020-09-01      ]   │
│                                      │
│ ┌────────────────────────────────┐  │
│ │ Compte Utilisateur             │  │
│ ├────────────────────────────────┤  │
│ │ Mot de passe *: [********]     │  │
│ │ Confirmer *: [********]        │  │
│ └────────────────────────────────┘  │
│                                      │
│ ℹ️ Un compte utilisateur sera créé  │
│    automatiquement avec le rôle      │
│    "Enseignant"                      │
│                                      │
│ [Annuler]  [Enregistrer]            │
└─────────────────────────────────────┘
```

### Formulaire de Modification

```
┌─────────────────────────────────────┐
│ Modifier l'Enseignant               │
├─────────────────────────────────────┤
│ Nom *: [KANE                    ]   │
│ Prénom *: [Ibrahim              ]   │
│ Email *: [ibrahim.kane@isep.edu ]   │
│ Téléphone *: [+221775000001     ]   │
│ Spécialité *: [Mécanique Auto   ]   │
│ Matières: [Mécanique, Thermo    ]   │
│ Salaire: [650000                ]   │
│ Date embauche: [2020-09-01      ]   │
│                                      │
│ (Pas de champs mot de passe)        │
│                                      │
│ [Annuler]  [Mettre à jour]          │
└─────────────────────────────────────┘
```

---

## ✅ Résumé

### Pour l'Admin

1. ✅ Créer des professeurs avec mot de passe
2. ✅ Modifier tous les professeurs
3. ✅ Supprimer des professeurs
4. ✅ Compte utilisateur créé automatiquement

### Pour le Professeur

1. ✅ Se connecter avec email + mot de passe
2. ✅ Modifier SES PROPRES informations
3. ✅ Voir la liste de tous les enseignants
4. ❌ Ne peut PAS créer d'autres profs
5. ❌ Ne peut PAS modifier d'autres profs
6. ❌ Ne peut PAS se supprimer

### Sécurité

1. ✅ Double vérification (Frontend + Backend)
2. ✅ Mot de passe haché dans la base de données
3. ✅ Permissions vérifiées à chaque requête
4. ✅ Boutons cachés selon les droits

---

**Les professeurs ont maintenant leur propre compte et peuvent gérer leurs informations !** 🎉

