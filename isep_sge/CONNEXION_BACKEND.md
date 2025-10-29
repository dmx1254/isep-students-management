# 🔌 Connexion Frontend-Backend

## ✅ Ce qui a été fait

### 1. **Configuration API** 
Fichier : `src/config/api.ts`
- URL du backend : `http://localhost:8000/api`
- Tous les endpoints définis

### 2. **Service d'authentification**
Fichier : `src/services/auth.ts`
- `login()` - Connexion
- `logout()` - Déconnexion
- `getCurrentUser()` - Récupérer l'utilisateur actuel
- Gestion automatique des tokens JWT

### 3. **Service API générique**
Fichier : `src/services/api.ts`
- Gestion automatique des tokens JWT
- Rafraîchissement automatique des tokens expirés
- Gestion des erreurs
- Méthodes : GET, POST, PUT, PATCH, DELETE

### 4. **AuthContext mis à jour**
Fichier : `src/contexts/AuthContext.tsx`
- ✅ Connexion au backend Django
- ✅ Gestion des tokens JWT
- ✅ Vérification automatique de la session au chargement
- ✅ Gestion des erreurs

### 5. **LoginForm amélioré**
Fichier : `src/components/Auth/LoginForm.tsx`
- ✅ Affichage des erreurs du backend
- ✅ Message d'aide pour créer un superuser

---

## 🧪 Comment Tester

### Étape 1 : Lancer le backend

```bash
# Dans un terminal
cd backend
source venv/Scripts/activate    # Git Bash
python manage.py runserver
```

Vous devriez voir :
```
Starting development server at http://127.0.0.1:8000/
```

### Étape 2 : Créer un utilisateur de test (si pas déjà fait)

```bash
# Dans le terminal backend (nouveau terminal ou CTRL+C puis relancer après)
python manage.py createsuperuser

# Entrez :
# Email: admin@isep.edu
# Nom: Admin
# Prénom: Système
# Password: admin123
# Password (again): admin123
```

### Étape 3 : Lancer le frontend

```bash
# Dans un NOUVEAU terminal
cd isep_sge
npm run dev
```

Vous devriez voir :
```
VITE ready in Xms
Local: http://localhost:5173/
```

### Étape 4 : Tester la connexion

1. Ouvrez votre navigateur : `http://localhost:5173/`
2. Vous verrez le formulaire de connexion
3. Sélectionnez **Administrateur** comme rôle
4. Entrez :
   - **Email** : `admin@isep.edu`
   - **Password** : `admin123`
5. Cliquez sur **Se connecter**

✅ **Succès** : Vous serez redirigé vers le tableau de bord !

---

## 🔍 Vérification dans le Navigateur

### Console Navigateur (F12)

Vérifiez le localStorage :
```javascript
// Dans la console
localStorage.getItem('access_token')  // Devrait afficher le JWT token
localStorage.getItem('user')          // Devrait afficher l'utilisateur
```

### Network Tab

Vérifiez les requêtes :
1. Ouvrez F12 → Onglet Network
2. Connectez-vous
3. Vous devriez voir :
   - `POST http://localhost:8000/api/auth/login/` → Status 200
   - Réponse avec : `user`, `access`, `refresh`

---

## ⚙️ Configuration de l'URL du Backend

### Option 1 : Modifier directement (actuel)
Fichier : `src/config/api.ts`
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:8000/api',  // ← Modifiez cette ligne
  // ...
}
```

### Option 2 : Variables d'environnement (si .env n'est pas bloqué)
Créez `.env` à la racine de `isep_sge/` :
```env
VITE_API_URL=http://localhost:8000/api
```

Puis dans `api.ts` :
```typescript
BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
```

---

## 🔐 Tokens JWT

### Stockage
- **Access Token** → `localStorage.access_token` (durée : 60 minutes)
- **Refresh Token** → `localStorage.refresh_token` (durée : 24 heures)
- **User** → `localStorage.user` (objet utilisateur)

### Rafraîchissement automatique
Le token d'accès est automatiquement rafraîchi quand :
- Une requête retourne 401 (Unauthorized)
- Le refresh token est encore valide

### Déconnexion automatique
Si le refresh token est expiré :
- Tous les tokens sont supprimés
- L'utilisateur est redirigé vers la page de connexion

---

## 🐛 Débogage

### Erreur : "Impossible de se connecter au serveur"

**Cause** : Le backend n'est pas lancé

**Solution** :
```bash
cd backend
source venv/Scripts/activate
python manage.py runserver
```

### Erreur : "CORS error"

**Cause** : Le frontend n'est pas autorisé à se connecter au backend

**Solution** : Vérifiez `backend/isep_backend/settings.py` :
```python
CORS_ALLOWED_ORIGINS = [
    'http://localhost:5173',  # ← Votre URL frontend
]
```

### Erreur : "Email ou mot de passe incorrect"

**Cause** : L'utilisateur n'existe pas dans le backend

**Solution** : Créez un superuser :
```bash
python manage.py createsuperuser
```

### Erreur : "Network request failed"

**Cause** : URL du backend incorrecte

**Solution** : Vérifiez `src/config/api.ts` :
```typescript
BASE_URL: 'http://localhost:8000/api',  // ← Vérifiez le port
```

---

## 📝 Flux d'Authentification

```
1. User saisit email + password
   ↓
2. Frontend → POST /api/auth/login/
   ↓
3. Backend Django vérifie credentials
   ↓
4. Backend retourne { user, access, refresh }
   ↓
5. Frontend stocke tokens + user dans localStorage
   ↓
6. Frontend redirige vers dashboard
   ↓
7. Toutes les requêtes suivantes incluent : 
   Header: Authorization: Bearer <access_token>
```

---

## ✅ Checklist de Test

- [ ] Backend lancé sur port 8000
- [ ] Frontend lancé sur port 5173
- [ ] Superuser créé dans le backend
- [ ] Console navigateur ouverte (F12)
- [ ] Onglet Network actif
- [ ] Connexion réussie
- [ ] Tokens stockés dans localStorage
- [ ] Redirection vers dashboard
- [ ] Déconnexion fonctionne

---

## 🎯 Prochaines Étapes

Une fois l'authentification testée et fonctionnelle :

1. ✅ Authentification connectée
2. 🔄 Connecter DataContext au backend
3. 🔄 Récupérer les étudiants depuis l'API
4. 🔄 Récupérer les enseignants depuis l'API
5. 🔄 Récupérer les cours depuis l'API
6. 🔄 etc.

---

## 📞 Support

Si problème :
1. Vérifiez que les 2 serveurs sont lancés
2. Vérifiez la console navigateur (erreurs JS)
3. Vérifiez le terminal backend (erreurs Django)
4. Vérifiez l'onglet Network (requêtes HTTP)

---

**L'authentification est maintenant connectée au backend Django !** 🎉

