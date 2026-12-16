# 🔍 PRE-UPLOAD VERIFICATION - AVANT D'UPLOADER SUR GITHUB

Exécutez cette checklist **AVANT** d'uploader sur GitHub!

---

## 📁 STRUCTURE DU PROJET

### ✅ Vérifier dossiers principaux

```
✓ erp/              (Module principal Django - DOIT EXISTER)
✓ frontend/         (React + Vite - DOIT EXISTER)
✓ apps/             (Modules ERP - DOIT EXISTER)
  ├─ accounts/
  ├─ dashboard/
  ├─ inventory/
  ├─ sales/
  ├─ purchases/
  ├─ production/
  ├─ accounting/
  ├─ hr/
  └─ partners/
```

**À vérifier**:
```bash
# Windows PowerShell - Allez au dossier projet et exécutez:
Get-ChildItem -Recurse -Depth 1 | Where-Object { $_.PSIsContainer } | Select-Object Name
```

Vous devez voir: erp/, frontend/, apps/, manage.py, etc.

---

## 📄 FICHIERS CONFIGURATION CRITIQUES

### ✅ Backend (Django)

```
□ manage.py                         - Point d'entrée Django
□ erp/settings.py                  - Config (adapté PythonAnywhere? ✓)
□ erp/wsgi.py                      - WSGI application
□ erp/urls.py                      - URLs principales
□ erp/__init__.py                  - Package init
□ requirements.txt                 - Dépendances
□ requirements_pythonanywhere.txt  - Dépendances optimisées
□ Procfile                         - Config déploiement
□ runtime.txt                      - Version Python
□ build.sh                         - Script build
□ .env.example                     - Variables d'env template
```

### ✅ Frontend (React)

```
□ frontend/package.json            - Dépendances npm
□ frontend/vite.config.ts          - Config Vite
□ frontend/index.html              - HTML principal
□ frontend/src/main.tsx            - Point d'entrée React
□ frontend/src/App.tsx             - App component
□ frontend/tsconfig.json           - Config TypeScript
```

### ✅ Sécurité

```
□ .gitignore                       - Fichiers ignorés ✓
□ .env                             - JAMAIS commiter! (.gitignore?)
```

---

## 🔧 VÉRIFICATIONS TECHNIQUES

### ✅ Python & Django

```bash
# Vérifier Python
python --version          # Doit être 3.10+

# Vérifier Django
python -c "import django; print(django.get_version())"    # Doit être 6.x

# Vérifier requir ements
pip freeze | grep -i django        # Doit avoir Django, DRF, etc
```

### ✅ Node & Frontend

```bash
# Vérifier Node
node --version            # Doit être 18+
npm --version             # Doit être 9+

# Vérifier dépendances
cd frontend && npm list   # Doit avoir React, Vite, etc

# Build test
npm run build             # Doit réussir, créer dist/
```

### ✅ Code Django

```bash
# Vérifier pas de syntax errors
python manage.py check    # Doit afficher "System check identified no issues"

# Vérifier migrations
python manage.py migrate --plan    # Doit lister migrations

# Collectstatic
python manage.py collectstatic --noinput --dry-run    # Test sans créer
```

---

## 💾 FICHIERS À NE PAS INCLURE

### ❌ Fichiers à IGNORER

```
.env                   - JAMAIS!
.venv/ ou venv/        - Environnement virtuel
__pycache__/           - Cache Python
*.pyc                  - Fichiers compilés
node_modules/          - Dépendances npm
.vscode/               - Settings VS Code
.idea/                 - Settings IntelliJ
db.sqlite3             - Base de données locale
*.db
dist/                  - Build output (peut être inclus mais optionnel)
.DS_Store              - macOS stuff
```

**Vérifier**: .gitignore contient tous ces patterns ✓

```bash
# Vérifier gitignore correct
cat .gitignore

# Lister fichiers qui SERAIENT commités
git status
# Ne doit PAS afficher: .env, __pycache__, node_modules, etc
```

---

## 📝 CONTENU FICHIERS CLÉS

### ✅ settings.py

Doit contenir:

```python
# Doit avoir cette ligne pour détecter PythonAnywhere:
is_pythonanywhere = os.getenv('PYTHONANYWHERE_DOMAIN') is not None

# Doit adapter BD selon environment:
if is_pythonanywhere:
	# SQLite
else:
	# PostgreSQL ou SQLite

# Celery adapté:
if is_pythonanywhere:
	CELERY_ALWAYS_EAGER = True
	# etc

# ALLOWED_HOSTS:
ALLOWED_HOSTS = [...pythonanywhere.com...]
```

Vérifier: Ouvrir `erp/settings.py` et chercher ces lignes ✓

### ✅ requirements.txt

Doit contenir:

```
Django>=6.0,<7.0
djangorestframework>=3.15
django-allauth>=0.63
celery>=5.4
gunicorn>=22.0
whitenoise>=6.6
django-cors-headers>=4.3
# ... autres
```

Vérifier:
```bash
cat requirements.txt | head -20
```

### ✅ requirements_pythonanywhere.txt

Doit être IDENTIQUE à requirements.txt mais SANS:
```
❌ psycopg2-binary (pas besoin SQLite)
❌ redis (Celery eager)
```

---

## 🔐 ENVIRONNEMENT

### ✅ Variables d'env template

Fichier `.env.example` doit exister avec:

```
DEBUG=False
SECRET_KEY=change-me-in-production
ALLOWED_HOSTS=localhost,127.0.0.1,yourdomain.com
DATABASE_URL=sqlite:///db.sqlite3
REDIS_URL=redis://localhost:6379/0
PYTHONANYWHERE_DOMAIN=
PYTHONANYWHERE_USERNAME=
```

Vérifier:
```bash
cat .env.example
```

---

## ✨ TESTS LOCAUX

### ✅ Backend

```bash
# Lancer serveur local
python manage.py runserver

# Tester endpoints
# http://localhost:8000/api/
# http://localhost:8000/admin/
# http://localhost:8000/accounts/
```

### ✅ Frontend

```bash
cd frontend
npm run dev

# Tester interface
# http://localhost:5173
```

---

## 📊 CHECKLIST PRÉ-UPLOAD

Marquez tout comme ✓:

```
Dossiers:
  □ erp/           présent
  □ frontend/      présent
  □ apps/          présent complet

Fichiers config:
  □ manage.py      existe
  □ settings.py    adapté PythonAnywhere
  □ wsgi.py        existe
  □ requirements.txt    existe
  □ requirements_pythonanywhere.txt   existe
  □ Procfile       existe
  □ runtime.txt    existe
  □ build.sh       existe
  □ .env.example   existe
  □ .gitignore     existe
  □ netlify.toml   existe (pour frontend)

Code quality:
  □ Pas de __pycache__ à commiter
  □ Pas de node_modules à commiter
  □ Pas de .env réel sur GitHub
  □ Pas de .vscode ou .idea
  □ Pas de *.pyc files

Tests:
  □ python manage.py check réussit
  □ npm run build réussit (frontend)
  □ python manage.py migrate --plan OK
  □ Pas d'import errors

Sécurité:
  □ .env.example a pas de vrais secrets
  □ SECRET_KEY à générer en prod
  □ DEBUG=False pour production
  □ ALLOWED_HOSTS correctement défini

Git:
  □ .gitignore ignore tous fichiers sensibles
  □ git status ne montre pas fichiers secrets
  □ Repo GitHub prêt: https://github.com/AZAS1997/WissalBois
```

---

## 🚨 SI QUELQUE CHOSE EST MANQUANT

**À faire avant de uploader:**

```
Exemple: Pas de settings.py adapté?
→ Lire PYTHONANYWHERE_SETTINGS.md et corriger

Exemple: Pas requirements_pythonanywhere.txt?
→ Lire REQUIREMENTS_EXPLANATION.md et créer

Exemple: .gitignore incomplet?
→ Lire le .gitignore fourni et mettre à jour
```

---

## ✅ PRÊT À UPLOADER?

Une fois TOUT coché ✓:

**Allez à**: `UPLOAD_GITHUB_WISSALBOIS.md`

**C'est parti!** 🚀

---

## 💡 ASTUCE

Exécuter avant upload:

```bash
# Vérifier fichiers à commiter
git status

# Ne doit afficher:
# - .env (secrets)
# - __pycache__ (cache)
# - node_modules (dépendances)
# - .venv (virtualenv)
# - db.sqlite3 (base locale)

# Si vus: ajouter à .gitignore et re-tester
```

---

**Besoin d'aide?** Consultez le guide spécifique! 📚
