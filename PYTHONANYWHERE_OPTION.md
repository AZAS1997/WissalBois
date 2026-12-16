# 🐍 DÉPLOYER SUR PYTHONANYWHERE (GRATUIT)

## Avantages PythonAnywhere:
```
✅ 100% gratuit (pas de crédit limité)
✅ Web-based editor (zéro CLI)
✅ Automatique HTTPS
✅ Support Django natif
✅ Très simple pour Django
```

## Limitations:
```
⚠️ CPU limité (peut être lent)
⚠️ RAM limitée (512 MB gratuit)
⚠️ Pas idéal pour gros volume
⚠️ Pas de Redis gratuit (Celery complexity)
```

---

## COMPARAISON RAPIDE:

```
			  Railway          PythonAnywhere      Fly.io
Gratuit      $5 crédit        OUI 100%            OUI
CPU          Bon              Limité              Partagé
Setup        15 min           10 min              20 min
PostgreSQL   Gratuit          Payant              Gratuit
Recommendation MVP/startup     Non-tech team       Performance
```

---

## 🚀 DÉPLOYER SUR PYTHONANYWHERE (20 MIN)

### ÉTAPE 1: Créer compte
```
1. Allez: https://www.pythonanywhere.com
2. Click: "Sign up"
3. Créer compte gratuit
4. Vérifier email
```

### ÉTAPE 2: Créer Web App
```
1. Dashboard → Web
2. Click: "Add a new web app"
3. Sélectionnez: Python 3.10 (ou 3.11)
4. Framework: Django
5. Project path: (default OK)
```

### ÉTAPE 3: Configurer la BD
```
1. PythonAnywhere fourni une SQLite gratuite
   OU
2. Upgrade pour PostgreSQL (payant)
```

### ÉTAPE 4: Clone depuis GitHub
```
1. Terminal (dans PythonAnywhere)
2. Allez au dossier du projet
3. git clone https://github.com/AZAS1997/wissal.git
4. pip install -r requirements.txt
5. python manage.py migrate
```

### ÉTAPE 5: Configurer Web App
```
1. Web App settings
2. Source code: /home/username/wissal
3. Working directory: /home/username
4. WSGI file: /home/username/wissal/erp/wsgi.py
5. Virtual environment: /home/username/.virtualenvs/wissal
```

### ÉTAPE 6: Reload
```
Click: "Reload Web App"
Attend quelques secondes
```

### RÉSULTAT:
```
Votre app est à:
https://your_username.pythonanywhere.com
```

---

## ⚠️ POINTS À ADAPTER:

### 1. Database (settings.py)
Au lieu de PostgreSQL, utiliser SQLite (gratuit):
```python
DATABASES = {
	'default': {
		'ENGINE': 'django.db.backends.sqlite3',
		'NAME': '/home/username/wissal/db.sqlite3',
	}
}
```

### 2. Static files
```python
STATIC_ROOT = '/home/username/wissal/staticfiles'
STATIC_URL = '/static/'
```

### 3. Celery/Redis
**Sur PythonAnywhere gratuit: pas possible**

Options:
- A) Désactiver Celery (simplifier)
- B) Utiliser scheduler externe (Upstash, etc)
- C) Upgrade vers plan payant

---

## 📋 CHECKLIST PYTHONANYWHERE:

```
□ Compte créé et vérified
□ Python 3.10+ sélectionné
□ Django app créée
□ Code cloné depuis GitHub
□ requirements.txt installés
□ Migrations exécutées
□ WSGI file configuré
□ Static files collectés
□ App reloadée
□ URL accessible
```

---

## 🎯 MAIS ATTENTION!

**PythonAnywhere + Django + PostgreSQL = Problématique**

Car:
- PostgreSQL n'est pas gratuit sur PythonAnywhere
- SQLite gratuit mais limité
- Celery/Redis pas supporté gratuitement

**Solutions:**
1. **Rester sur Railway** (meilleur rapport)
2. **Utiliser PythonAnywhere + SQLite** (simple mais limité)
3. **Fly.io** (vraiment gratuit, meilleur que PythonAnywhere)

---

## 🤔 QUESTION:

**Voulez-vous:**
- A) Continuer avec **Railway** (recommandé)
- B) Essayer **PythonAnywhere** (simple setup)
- C) Essayer **Fly.io** (gratuit 100%)

**Laquelle?**

---

## SÎ VOUS PRÉFÉREZ PYTHONANYWHERE:

Pas de problème! Je vais créer un guide complet pour:
1. Adapter votre code (SQLite au lieu de PostgreSQL)
2. Désactiver Celery/Redis
3. Déployer step-by-step

**Dites-moi!** 🚀
