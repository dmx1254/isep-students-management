# 🧪 Test des Permissions - Guide Complet

## ✅ Permissions Configurées

### Backend (Django REST)

| ViewSet | Liste/Détail | Créer | Modifier | Supprimer |
|---------|--------------|-------|----------|-----------|
| **Students** | Admin + Enseignants | Admin | Admin | Admin |
| **Teachers** | Tous authentifiés | Admin | Admin + Owner | Admin |
| **Courses** | Admin + Enseignants | Admin | Admin | Admin |
| **AcademicRecords** | Admin + Enseignants | Admin + Enseignants | Admin + Enseignants | - |
| **Enrollments** | Tous | Admin | Admin | Admin |
| **Payments** | Admin + Compta | Admin + Compta | - | - |
| **Diplomas** | Admin + Enseignants | Admin | Admin | Admin |
| **Notifications** | Own + Admin | Tous | - | - |

### Frontend (React)

Boutons cachés selon le rôle :
- ✅ Admin : Voit TOUS les boutons
- ✅ Enseignant : Voit uniquement consultation + bouton Edit sur SES données
- ✅ Compta : Boutons pour paiements
- ✅ Étudiant : Lecture seule de ses données

---

## 🧪 Plan de Test

### Test 1 : Admin (Tous les droits)

**Connexion** : `admin@isep.edu` / votre_password

#### Étudiants
- [ ] Voir la liste ✅
- [ ] Créer un étudiant ✅
- [ ] Modifier un étudiant ✅
- [ ] Supprimer un étudiant ✅
- [ ] Exporter CSV/Excel ✅

#### Enseignants
- [ ] Voir la liste ✅
- [ ] Créer un enseignant (avec mot de passe) ✅
- [ ] Modifier n'importe quel enseignant ✅
- [ ] Supprimer un enseignant ✅

#### Cours
- [ ] Voir la liste ✅
- [ ] Créer un cours ✅
- [ ] Modifier un cours ✅
- [ ] Supprimer un cours ✅

#### Notes
- [ ] Voir la liste ✅
- [ ] Ajouter une note ✅
- [ ] Modifier une note ✅

#### Paiements
- [ ] Voir la liste ✅
- [ ] Créer un paiement ✅

#### Diplômes
- [ ] Voir la liste ✅
- [ ] Créer un diplôme ✅
- [ ] Modifier un diplôme ✅
- [ ] Supprimer un diplôme ✅

---

### Test 2 : Enseignant (Lecture + Ses Données)

**Connexion** : Créez d'abord un prof avec admin, puis connectez-vous

#### Étudiants
- [ ] Voir la liste ✅ (lecture seule)
- [ ] Bouton "Ajouter" invisible ❌ ✅
- [ ] Boutons Edit/Delete invisibles ❌ ✅

#### Enseignants  
- [ ] Voir la liste ✅
- [ ] Bouton "Ajouter" invisible ❌ ✅
- [ ] Bouton Edit visible UNIQUEMENT sur SA ligne ✅
- [ ] Bouton Delete invisible partout ❌ ✅
- [ ] Cliquer Edit sur sa ligne → Formulaire s'ouvre ✅
- [ ] Modifier ses données → Sauvegarde réussie ✅

#### Cours
- [ ] Voir la liste ✅ (lecture seule)
- [ ] Bouton "Ajouter" invisible ❌ ✅
- [ ] Boutons Edit/Delete invisibles ❌ ✅

#### Notes
- [ ] Voir la liste ✅
- [ ] Bouton "Ajouter une note" VISIBLE ✅
- [ ] Peut ajouter des notes ✅
- [ ] Peut modifier des notes ✅

#### Paiements
- [ ] Accès refusé (403) ❌ ✅

#### Diplômes
- [ ] Voir la liste ✅ (lecture seule)
- [ ] Boutons Edit/Delete invisibles ❌ ✅

---

### Test 3 : Comptable (Paiements uniquement)

**Connexion** : Créez un user avec `role='compta'`

#### Paiements
- [ ] Voir la liste ✅
- [ ] Bouton "Ajouter" visible ✅
- [ ] Peut créer des paiements ✅

#### Autres Ressources
- [ ] Accès refusé ou limité ❌ ✅

---

### Test 4 : Étudiant (Ses Données uniquement)

**Connexion** : Créez un student lié à un user

#### Mon Profil
- [ ] Voir ses informations ✅
- [ ] Voir ses notes ✅
- [ ] Voir ses paiements ✅

#### Autres
- [ ] Pas d'accès aux listes complètes ❌ ✅

---

## 🔍 Commandes de Test Backend

### Créer un enseignant de test

```bash
cd backend
python manage.py shell
```

```python
from api.models import User, Teacher

# Créer le User
user = User.objects.create_user(
    email='prof.test@isep.edu',
    password='test123',
    nom='TEST',
    prenom='Professeur',
    role='enseignant'
)

# Créer le Teacher lié
teacher = Teacher.objects.create(
    user=user,
    nom='TEST',
    prenom='Professeur',
    email='prof.test@isep.edu',
    telephone='+221770000000',
    specialite='Test',
    matieres=['Test'],
    date_embauche='2024-01-01'
)

print(f"✅ Enseignant créé : {teacher.email}")
print(f"✅ User lié : {user.email}")
```

### Tester les permissions via API

```bash
# Se connecter en prof
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"prof.test@isep.edu","password":"test123"}'

# Copier le token access
TOKEN="votre_token_ici"

# Essayer de créer un étudiant (devrait échouer 403)
curl -X POST http://localhost:8000/api/students/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nom":"TEST","prenom":"Student",...}'

# Voir la liste des étudiants (devrait marcher 200)
curl -X GET http://localhost:8000/api/students/ \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📋 Checklist de Validation

### Frontend

Pour chaque rôle, vérifier dans la console navigateur :

```javascript
// Qui suis-je ?
console.log(localStorage.getItem('user'));

// Quelles données je vois ?
console.log(dataContext.students);
console.log(dataContext.teachers);
```

### Backend

Vérifier les logs Django :
```
[timestamp] "GET /api/students/ HTTP/1.1" 200
[timestamp] "POST /api/students/ HTTP/1.1" 403  ← Enseignant bloqué
[timestamp] "PATCH /api/teachers/xxx/ HTTP/1.1" 200  ← Prof modifie ses données
```

---

## ⚠️ Résultats Attendus par Rôle

### Admin
- ✅ Tous les boutons visibles
- ✅ Toutes les requêtes passent (200/201)
- ✅ Peut tout faire

### Enseignant
- ✅ Voit les listes (students, teachers, courses, diplomas)
- ✅ Bouton Edit UNIQUEMENT sur ses propres données (teachers)
- ✅ Peut ajouter/modifier des notes
- ❌ Pas de boutons Créer/Modifier/Supprimer sur students/courses/diplomas
- ❌ Requêtes POST/PATCH/DELETE → 403 Forbidden

### Compta
- ✅ Voit les paiements
- ✅ Peut créer des paiements
- ❌ Pas d'accès aux autres ressources

### Étudiant
- ✅ Voit SES données
- ❌ Pas d'accès aux listes complètes
- ❌ Aucune modification possible

---

## 🐛 Débogage

### Erreur : Enseignant ne voit rien

**Cause** : Permissions backend trop restrictives

**Solution** : Vérifier que `get_permissions()` permet `IsAdminOrTeacher` pour `list`

### Erreur : Enseignant peut créer

**Cause** : Frontend ne cache pas le bouton

**Solution** : Vérifier `{isAdmin && <button>...}`

### Erreur : Professeur peut modifier autre prof

**Cause** : Condition `canEdit` incorrecte

**Solution** : Vérifier `user?.email === teacher.email`

---

## ✅ Validation Finale

Tout fonctionne si :

1. **Admin** :
   - ✅ Peut TOUT faire (CRUD complet)
   
2. **Enseignant** :
   - ✅ Voit les listes (students, teachers, courses)
   - ✅ Peut modifier SES PROPRES données teacher
   - ✅ Peut ajouter/modifier des notes
   - ❌ Ne peut PAS créer/modifier/supprimer students/courses
   - ❌ Ne peut PAS modifier d'autres enseignants
   - ❌ Ne peut PAS se supprimer

3. **Compta** :
   - ✅ Gère les paiements
   
4. **Étudiant** :
   - ✅ Voit ses données
   - ❌ Rien modifier

---

**Testez maintenant avec les différents rôles !** 🚀

Si tout fonctionne :
- ✅ Permissions OK
- ✅ Sécurité OK
- ✅ UX adaptée par rôle

