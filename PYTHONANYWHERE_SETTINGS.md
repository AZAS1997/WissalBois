# PYTHONANYWHERE CONFIGURATION
# Ce fichier explique comment adapter erp/settings.py pour PythonAnywhere

## ⚠️ MODIFICATIONS NÉCESSAIRES dans erp/settings.py:

### 1. DATABASE - Remplacer PostgreSQL par SQLite

CHERCHEZ dans settings.py:
```python
if config('DATABASE_URL', default=None):
	DATABASES = {
		'default': dj_database_url.config(...)
	}
else:
	DATABASES = {
		'default': {
			'ENGINE': 'django.db.backends.postgresql',
			...
		}
	}
```

REMPLACEZ par:
```python
# PythonAnywhere: Utiliser SQLite (gratuit)
if os.getenv('PYTHONANYWHERE_DOMAIN'):  # Détect PythonAnywhere
	DATABASES = {
		'default': {
			'ENGINE': 'django.db.backends.sqlite3',
			'NAME': os.path.join(BASE_DIR, 'db.sqlite3'),
		}
	}
elif config('DATABASE_URL', default=None):
	DATABASES = {
		'default': dj_database_url.config(...)
	}
else:
	DATABASES = {
		'default': {
			'ENGINE': 'django.db.backends.sqlite3',
			'NAME': os.path.join(BASE_DIR, 'db.sqlite3'),
		}
	}
```

---

### 2. CELERY - Mode eager (synchrone, pas besoin de Redis)

CHERCHEZ:
```python
CELERY_BROKER_URL = config('REDIS_URL', default='redis://localhost:6379/0')
CELERY_RESULT_BACKEND = config('REDIS_URL', default='redis://localhost:6379/0')
```

REMPLACEZ par:
```python
# PythonAnywhere sans Redis: mode eager (synchrone)
if os.getenv('PYTHONANYWHERE_DOMAIN'):
	CELERY_BROKER_URL = 'memory://'  # In-memory broker
	CELERY_RESULT_BACKEND = 'db+sqlite:///celery.db'
	CELERY_ALWAYS_EAGER = True  # Exécute tasks synchronement
	CELERY_EAGER_PROPAGATES_EXCEPTIONS = True
else:
	CELERY_BROKER_URL = config('REDIS_URL', default='redis://localhost:6379/0')
	CELERY_RESULT_BACKEND = config('REDIS_URL', default='redis://localhost:6379/0')
	CELERY_ALWAYS_EAGER = False
```

---

### 3. STATIC FILES - Adapter pour PythonAnywhere

CHERCHEZ:
```python
STATIC_ROOT = ...
STATIC_URL = ...
```

REMPLACEZ par:
```python
# PythonAnywhere: Static files
STATIC_URL = '/static/'
if os.getenv('PYTHONANYWHERE_DOMAIN'):
	STATIC_ROOT = os.path.join(BASE_DIR, '..', 'static_files')
else:
	STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
```

---

### 4. ALLOWED_HOSTS - Ajouter PythonAnywhere

CHERCHEZ:
```python
ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='localhost,127.0.0.1', cast=Csv())
```

REMPLACEZ par:
```python
default_hosts = 'localhost,127.0.0.1'
if os.getenv('PYTHONANYWHERE_DOMAIN'):
	username = os.getenv('PYTHONANYWHERE_USERNAME', 'username')
	pythonanywhere_domain = f'{username}.pythonanywhere.com'
	default_hosts = f'{default_hosts},pythonanywhere.com,{pythonanywhere_domain}'

ALLOWED_HOSTS = config('ALLOWED_HOSTS', default=default_hosts, cast=Csv())
```

---

## ÉTAPES COMPLÈTES:

### A. Modifier erp/settings.py:

Repérez les 4 sections ci-dessus et adaptez-les.

Ou dites-moi "FIX SETTINGS" et je le fais automatiquement!

### B. Test local avec SQLite:

```bash
# Local testing
python manage.py migrate
python manage.py runserver
```

### C. Upload sur GitHub:

```bash
git add .
git commit -m "Adapt for PythonAnywhere SQLite"
git push
```

### D. Déployer sur PythonAnywhere:

Voir: PYTHONANYWHERE_DEPLOY.md

---

## ⚠️ LIMITATIONS À SAVOIR:

```
❌ Pas de Celery/Redis temps réel
   → Tasks exécutées synchronement (plus lent)

❌ Limite RAM/CPU
   → Pas idéal gros volume

✅ SQLite gratuit
   → Fonctionne bien pour MVP

✅ Toute la logique métier reste
   → Zéro changement code métier
```

---

## NEXT?

Dites-moi:
1. "FIX SETTINGS" → Je modifie settings.py
2. "DEPLOY GUIDE" → Je crée le guide complet PythonAnywhere
3. "BOTH" → Je fais tout!

Allez-y! 🚀
