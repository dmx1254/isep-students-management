# 📝 Notes d'Installation - Backend Django

## ✅ Compatibilité Python

Ce backend est compatible avec :
- ✅ **Python 3.13** (testé et fonctionnel)
- ✅ **Python 3.12**
- ✅ **Python 3.11**
- ✅ **Python 3.10**

## 🔧 Packages Importants

### setuptools
**Obligatoire** pour Python 3.13+ car `pkg_resources` a été retiré de la bibliothèque standard.

```bash
pip install setuptools
```

### Pillow
Version `>=10.3.0` requise pour Python 3.13.
Les versions plus anciennes ne sont pas compatibles.

### psycopg2-binary
**Retiré** du `requirements.txt` car :
- Pas compatible avec Python 3.13 (pour l'instant)
- Non nécessaire en développement (on utilise SQLite)
- Pour production avec PostgreSQL, utilisez Python 3.11 ou 3.12

## 📋 Ordre d'Installation

L'ordre est **important** :

1. Créer venv
2. Activer venv
3. **Mettre à jour pip** ← Important !
4. **Installer setuptools** ← Avant requirements.txt !
5. Installer requirements.txt
6. Créer migrations
7. Appliquer migrations
8. Créer superuser
9. Lancer serveur

## 💻 Commandes par Terminal

### Git Bash (Windows)
```bash
source venv/Scripts/activate
```

### PowerShell (Windows)
```powershell
.\venv\Scripts\Activate.ps1
```

Si erreur de politique :
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### CMD (Windows)
```cmd
venv\Scripts\activate.bat
```

### Linux/Mac
```bash
source venv/bin/activate
```

## 🐛 Débogage

### Vérifier que venv est activé
Vous devez voir `(venv)` devant votre prompt :
```bash
(venv) user@pc:~/project/backend$
```

### Vérifier l'installation
```bash
python manage.py check
```

Devrait afficher :
```
System check identified no issues (0 silenced).
```

### Vérifier les packages installés
```bash
pip list
```

Devrait inclure :
- Django
- djangorestframework
- djangorestframework-simplejwt
- django-cors-headers
- setuptools
- Pillow
- openpyxl
- reportlab

## 📊 Base de Données

### Développement
- **SQLite** (par défaut)
- Fichier : `db.sqlite3`
- Pas de configuration nécessaire

### Production
- **PostgreSQL** recommandé
- Installer : `pip install psycopg2-binary` (Python 3.11/3.12)
- Ou : `pip install psycopg2` (compiler depuis source)

## 🔄 Réinstallation Propre

Si vous voulez repartir de zéro :

```bash
# Supprimer venv et base de données
rm -rf venv db.sqlite3 api/migrations/0*.py

# Réinstaller
python -m venv venv
source venv/Scripts/activate
python -m pip install --upgrade pip
pip install setuptools
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
```

## 📦 Export de l'environnement

Pour créer un requirements.txt à jour :
```bash
pip freeze > requirements_generated.txt
```

## 🌍 Variables d'Environnement

Le fichier `.env` est déjà configuré avec des valeurs par défaut.

Pour production, changez :
- `SECRET_KEY` → Générez une nouvelle clé
- `DEBUG=False`
- `ALLOWED_HOSTS` → Votre domaine
- Base de données → PostgreSQL

## 🎯 Checklist Avant Démarrage

- [ ] Python 3.10+ installé
- [ ] venv créé et activé `(venv)` visible
- [ ] pip mis à jour
- [ ] setuptools installé
- [ ] requirements.txt installé sans erreur
- [ ] migrations créées
- [ ] migrations appliquées
- [ ] superuser créé
- [ ] `python manage.py check` → 0 erreurs

## 📞 Support

Si problème persistant :
1. Vérifiez la version de Python : `python --version`
2. Vérifiez que venv est activé : `which python` (Linux/Mac) ou `where python` (Windows)
3. Réinstallez setuptools : `pip install --force-reinstall setuptools`
4. Consultez les logs d'erreur complets

---

**Dernière mise à jour** : Janvier 2025
**Testé avec** : Python 3.13.1 sur Windows 11

