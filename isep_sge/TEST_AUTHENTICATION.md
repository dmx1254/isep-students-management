# 🧪 Test de l'Authentification Frontend ↔ Backend

## 🎯 Objectif

Tester que le frontend React se connecte correctement au backend Django via JWT.

---

## 📋 Prérequis

✅ Backend Django installé et lancé sur `http://localhost:8000`  
✅ Superuser créé dans le backend  
✅ Frontend React prêt  

---

## 🚀 Étapes de Test

### 1️⃣ Lancer le Backend (Terminal 1)

```bash
cd backend
source venv/Scripts/activate
python manage.py runserver
```

Attendez de voir :
```
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

### 2️⃣ Créer un Utilisateur Admin

**Si pas encore fait** :
```bash
# Dans un NOUVEAU terminal (ou CTRL+C puis relancer)
cd backend
source venv/Scripts/activate
python manage.py createsuperuser
```

Entrez :
- **Email** : `admin@isep.edu`
- **Nom** : `Admin`
- **Prénom** : `Système`
- **Password** : `admin123`
- **Password (again)** : `admin123`

### 3️⃣ Lancer le Frontend (Terminal 2)

```bash
cd isep_sge
npm run dev
```

Attendez de voir :
```
VITE v5.x.x ready in xxx ms
➜ Local: http://localhost:5173/
```

### 4️⃣ Ouvrir le Navigateur

1. Ouvrez : `http://localhost:5173/`
2. Appuyez sur **F12** pour ouvrir les outils développeur
3. Allez dans l'onglet **Network**
4. Allez dans l'onglet **Console**

### 5️⃣ Tester la Connexion

Dans le formulaire :
- **Rôle** : Administrateur
- **Email** : `admin@isep.edu`
- **Password** : `admin123`
- Cliquez sur **Se connecter**

---

## ✅ Résultats Attendus

### Dans l'onglet Network (F12)

Vous devriez voir :
```
POST http://localhost:8000/api/auth/login/
Status: 200 OK
```

**Réponse** (Preview) :
```json
{
  "user": {
    "id": "...",
    "email": "admin@isep.edu",
    "nom": "Admin",
    "prenom": "Système",
    "role": "admin",
    ...
  },
  "access": "eyJ0eXAiOiJKV1QiLC...",
  "refresh": "eyJ0eXAiOiJKV1QiLC..."
}
```

### Dans la Console (F12)

Tapez :
```javascript
localStorage.getItem('access_token')
localStorage.getItem('refresh_token')
localStorage.getItem('user')
```

Vous devriez voir les valeurs stockées.

### Dans l'Application

✅ Vous êtes **redirigé automatiquement** vers le tableau de bord  
✅ Vous voyez votre nom en haut à droite  
✅ Le sidebar affiche les menus selon votre rôle  

---

## ❌ Erreurs Possibles

### Erreur 1 : "Impossible de se connecter au serveur"

**Message** : `Network request failed` ou `CORS error`

**Causes** :
- Backend pas lancé
- Port incorrect
- CORS non configuré

**Solutions** :
1. Vérifiez que le backend est lancé : `http://localhost:8000/api/`
2. Vérifiez l'URL dans `src/config/api.ts`
3. Vérifiez CORS dans `backend/isep_backend/settings.py`

### Erreur 2 : "Email ou mot de passe incorrect"

**Status** : 401 Unauthorized

**Causes** :
- Utilisateur n'existe pas
- Mot de passe incorrect
- Rôle ne correspond pas

**Solutions** :
1. Créez un superuser : `python manage.py createsuperuser`
2. Vérifiez l'email et le mot de passe
3. Essayez sans sélectionner de rôle spécifique

### Erreur 3 : "CORS policy blocked"

**Message dans la console** :
```
Access to fetch at 'http://localhost:8000/api/auth/login/' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Solution** :

Dans `backend/isep_backend/settings.py`, vérifiez :
```python
CORS_ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:3000',
]
```

Puis redémarrez le backend :
```bash
python manage.py runserver
```

---

## 🔍 Vérifications

### Backend

1. **Tester l'API directement** :
   ```bash
   curl -X POST http://localhost:8000/api/auth/login/ \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@isep.edu","password":"admin123"}'
   ```

   Devrait retourner JSON avec `user`, `access`, `refresh`.

2. **Vérifier l'admin Django** :
   - Ouvrir : `http://localhost:8000/admin/`
   - Connectez-vous avec le superuser
   - Vérifiez que l'utilisateur existe

### Frontend

1. **Console navigateur** : Pas d'erreur rouge
2. **Network tab** : Requête POST réussie (200)
3. **Application tab** → Local Storage : Tokens présents
4. **Redirection** : Automatique vers `/tableau-de-bord`

---

## 📊 Structure des Tokens

### Access Token (JWT)
```
eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ...
```
- **Durée** : 60 minutes
- **Utilisation** : Envoyé dans chaque requête API
- **Header** : `Authorization: Bearer <token>`

### Refresh Token
```
eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ...
```
- **Durée** : 24 heures
- **Utilisation** : Obtenir un nouveau access token
- **Endpoint** : `POST /api/auth/token/refresh/`

---

## 🔄 Flux de Connexion Complet

```
1. User → Formulaire de connexion
   │
2. Frontend → POST /api/auth/login/
   │         { email, password, role }
   │
3. Backend Django → Vérifie credentials
   │
4. Backend → Génère JWT tokens
   │
5. Backend → Retourne { user, access, refresh }
   │
6. Frontend → Stocke dans localStorage
   │         - access_token
   │         - refresh_token
   │         - user
   │
7. Frontend → Redirige vers /tableau-de-bord
   │
8. Frontend → Requêtes suivantes avec header :
              Authorization: Bearer <access_token>
```

---

## 🛠️ Modifier l'URL du Backend

Si votre backend est sur un autre port ou domaine :

**Fichier** : `isep_sge/src/config/api.ts`
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:8000/api',  // ← Changez cette ligne
  // Exemples :
  // 'http://localhost:8001/api'
  // 'https://votre-domaine.com/api'
  // ...
}
```

---

## ✅ Test Réussi !

Une fois connecté, vous devriez voir :

✅ Tableau de bord avec données (bientôt depuis l'API)  
✅ Votre nom affiché en haut  
✅ Menu latéral selon votre rôle  
✅ Bouton de déconnexion fonctionnel  

---

## 🎯 Prochaine Étape

Maintenant que l'authentification fonctionne, on peut connecter :
- 📊 Les étudiants
- 👨‍🏫 Les enseignants
- 📚 Les cours
- 📝 Les notes
- 💰 Les paiements
- etc.

---

## 📞 Besoin d'Aide ?

### Commandes Utiles

```bash
# Voir les utilisateurs créés
cd backend
python manage.py shell
>>> from api.models import User
>>> User.objects.all()
>>> exit()

# Créer un utilisateur de test programmatiquement
python manage.py shell
>>> from api.models import User
>>> user = User.objects.create_user(
...     email='test@isep.edu',
...     password='test123',
...     nom='Test',
...     prenom='User',
...     role='etudiant'
... )
>>> exit()
```

---

**L'authentification est maintenant connectée au backend Django !** 🎉  
**Testez et dites-moi si ça marche !** 🚀

