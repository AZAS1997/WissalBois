# 🚀 DÉPLOYER SUR PYTHONANYWHERE - GUIDE COMPLET

## 📋 PRÉ-REQUIS

```
✅ Dépôt GitHub contenant le code
✅ Code local testé (npm run build a réussi)
✅ settings.py adapté pour PythonAnywhere
```

---

## 🎯 RÉSUMÉ EN 5 ÉTAPES

```
1. Créer compte PythonAnywhere
2. Cloner repo GitHub
3. Installer dépendances Python
4. Lancer migrations & collectstatic
5. Configurer Web App Django
6. Reload et test !
```

**Temps estimé: 20 minutes** ⏱️

---

## ÉTAPE 1: CRÉER COMPTE PYTHONANYWHERE

### 1.1 Inscription
```
1. Allez: https://www.pythonanywhere.com
2. Click: "Register"
3. Remplissez le formulaire
4. Email gratuit = suffisant
5. Vérifiez votre email
```

### 1.2 Information importante
```
Votre URL sera: https://USERNAME.pythonanywhere.com

Exemple: https://azas1997.pythonanywhere.com
```

**📝 Notez votre USERNAME** (vous en aurez besoin!)

---

## ÉTAPE 2: CRÉER WEB APP DJANGO

### 2.1 Dashboard PythonAnywhere
```
1. Login à pythonanywhere.com
2. Click menu "Web" (en haut à gauche)
3. Click bouton bleu: "+ Add a new web app"
```

### 2.2 Sélectionner Python
```
1. Choisissez: "Python 3.10" (ou 3.11 si disponible)
2. Framework: "Django"
3. Version Django: Laisser default ou "5.0"
```

### 2.3 Configuration auto (acceptez defaults)
```
PythonAnywhere crée automatiquement:
- /home/USERNAME/mysite
- virtualenv
- WSGI configuration
```

**Attendez** que le setup se termine (~30 sec)

---

## ÉTAPE 3: CLONER VOTRE REPO GITHUB

### 3.1 Ouvrir Console Bash
```
1. Click menu "Consoles" 
2. Click "$ Bash"
3. Nouvelle fenêtre s'ouvre
```

### 3.2 Naviguer et cloner
```bash
# Aller au home
cd ~

# Supprimer le dossier mysite (créé automatiquement)
rm -rf mysite

# Cloner votre repo
git clone https://github.com/AZAS1997/wissal.git mysite

# Entrer dans le dossier
cd ~/mysite

# Vérifier les fichiers
ls -la
# Devrait afficher: manage.py, erp/, frontend/, requirements.txt, etc
```

---

## ÉTAPE 4: INSTALLER LES DÉPENDANCES PYTHON

### 4.1 Activation du virtualenv
```bash
# PythonAnywhere crée un virtualenv automatique
# Il doit être dans: ~/.virtualenvs/mysite/bin/activate

workon mysite
# ou
source ~/.virtualenvs/mysite/bin/activate
```

### 4.2 Installer requirements
```bash
# Upgrader pip (important!)
pip install --upgrade pip

# Installer toutes les dépendances
pip install -r requirements.txt

# Vérifier (ne doit pas avoir d'erreur)
pip list | grep -i django
```

**⏱️ Cela peut prendre 2-3 minutes**

---

## ÉTAPE 5: MIGRATIONS ET STATIC FILES

### 5.1 Migrations Django
```bash
# S'assurer qu'on est dans le dossier mysite
cd ~/mysite

# Exécuter les migrations
python manage.py migrate

# Créer superuser (admin)
python manage.py createsuperuser

# Quand demandé:
# Username: admin
# Email: admin@example.com
# Password: (Choisissez une bonne! Pas admin1234!)
# Password again: (Confirmez)
```

### 5.2 Collectstatic
```bash
# Collecter tous les fichiers statiques
python manage.py collectstatic --noinput

# Devrait afficher: "X static files copied"
```

**⚠️ Si erreur whitenoise: c'est OK, PythonAnywhere gère ça**

---

## ÉTAPE 6: CONFIGURER WEB APP

### 6.1 Modifier WSGI
```
1. Retour Dashboard Web
2. Cliquez sur "mysite.pythonanywhere.com"
3. Scroll en bas: "Code" section
4. Click bouton "WSGI configuration file"
5. Éditeur s'ouvre
```

### 6.2 Remplacer le contenu WSGI
```python
# REMPLACEZ TOUT le contenu par:

import os
import sys

# Ajouter chemin project
path = os.path.expanduser('~/mysite')
if path not in sys.path:
	sys.path.insert(0, path)

# Variables d'env pour PythonAnywhere
os.environ['DJANGO_SETTINGS_MODULE'] = 'erp.settings'
os.environ['PYTHONANYWHERE_DOMAIN'] = 'your_username.pythonanywhere.com'
os.environ['PYTHONANYWHERE_USERNAME'] = 'your_username'
os.environ['DEBUG'] = 'False'
os.environ['SECRET_KEY'] = 'generate-a-random-secret-key-here'

# IMPORTANT: Générer SECRET_KEY unique!
# Ouvrir Python console et faire:
# from django.core.management.utils import get_random_secret_key
# print(get_random_secret_key())
# Puis remplacer ci-dessus

# Django WSGI
from django.core.wsgi import get_wsgi_application
application = get_wsgi_application()
```

### 6.3 Remplir settings
```
1. Cherchez: 'your_username'
2. Remplacez par: votre USERNAME PythonAnywhere

Exemple si username = "azas1997":
   os.environ['PYTHONANYWHERE_DOMAIN'] = 'azas1997.pythonanywhere.com'
   os.environ['PYTHONANYWHERE_USERNAME'] = 'azas1997'
```

### 6.4 Générer SECRET_KEY
```bash
# Dans la console Bash:
workon mysite
python

# Puis tapez:
from django.core.management.utils import get_random_secret_key
print(get_random_secret_key())

# Copier la clé affichée
# Remplacer dans WSGI file ci-dessus
# Ctrl+D pour quitter Python
```

### 6.5 Sauvegarder
```
1. Click bouton "Save"
2. Doit afficher: "File saved"
```

---

## ÉTAPE 7: CONFIGURER SOURCE PATH

### 7.1 Configuration Web App
```
Dashboard Web → mysite.pythonanywhere.com

Cherchez ces champs:
```

```
Source code:        /home/USERNAME/mysite
Working directory:  /home/USERNAME/mysite
WSGI file:          /home/USERNAME/mysite/erp/wsgi.py
Virtualenv:         /home/USERNAME/.virtualenvs/mysite
```

### 7.2 Remplir les chemins
```
1. Modifier "Source code" → /home/USERNAME/mysite
2. Modifier "Working directory" → /home/USERNAME/mysite
3. Virtualenv doit déjà être bon

(Remplacer USERNAME par votre username!)
```

---

## ÉTAPE 8: RELOAD WEB APP

### 8.1 Reload
```
1. Dashboard Web
2. Bouton vert: "Reload"
3. Attendre 10 secondes
```

### 8.2 Test
```
Allez à: https://USERNAME.pythonanywhere.com/

Vous devriez voir:
- Blank page (normal, pas de frontend)
- Ou erreur 404
```

### 8.3 Test API Backend
```
Éssayez: https://USERNAME.pythonanywhere.com/api/

Devrait afficher:
{
  "detail": "Authentication credentials were not provided."
}

Ou une liste d'endpoints API
```

✅ **Si vous voyez cela: BACKEND FONCTIONNE!**

---

## 🌐 CONNECTER NETLIFY (FRONTEND)

### Configuration Netlify avec l'URL PythonAnywhere

Une fois le backend en ligne:

```
1. URL backend: https://USERNAME.pythonanywhere.com
2. Aller à Netlify → Environment variables
3. Ajouter: VITE_API_URL = https://USERNAME.pythonanywhere.com
4. Redeploy Netlify
```

---

## ⚠️ DÉPANNAGE

### Erreur 500 (Internal Server Error)

```bash
# Vérifier logs PythonAnywhere
1. Dashboard Web
2. Click "mysite.pythonanywhere.com"
3. Scroll "Log files"
4. Ouvrir "Error log"
5. Chercher "[error]"
```

Causes courantes:
```
❌ SECRET_KEY non défini (settings.py erreur)
❌ DATABASE not found (migrations pas exécutées)
❌ Import error (requirements manquant)
```

### Erreur 404

```
Normal! Pas de frontend sur Django.
Test /api/ ou /admin/
```

### Erreur Permission

```bash
# Dans console:
chmod 644 ~/mysite/erp/wsgi.py
```

---

## ✅ CHECKLIST FINAL

```
□ Compte PythonAnywhere créé
□ Repo cloné (git clone réussi)
□ pip install -r requirements.txt (OK)
□ python manage.py migrate (OK)
□ python manage.py createsuperuser (OK)
□ python manage.py collectstatic (OK)
□ WSGI file modifié avec SECRET_KEY
□ Source code path configuré: /home/USERNAME/mysite
□ Working directory: /home/USERNAME/mysite
□ Virtualenv: /home/USERNAME/.virtualenvs/mysite
□ Web app reloadée
□ URL accessible: https://USERNAME.pythonanywhere.com/api/
□ Netlify configuré avec VITE_API_URL
```

---

## 🎉 RÉSULTAT FINAL

Vous avez:
```
Backend:  https://USERNAME.pythonanywhere.com (Django)
Frontend: https://your-site.netlify.app (React)
API:      https://USERNAME.pythonanywhere.com/api/
Admin:    https://USERNAME.pythonanywhere.com/admin/
```

---

## 📞 BESOIN D'AIDE?

Erreurs courantes et solutions:
https://www.pythonanywhere.com/help/

Documentation Django:
https://docs.djangoproject.com/

---

## 🚀 C'EST PARTI!

**Prêt à déployer?** Allez à pythonanywhere.com et commencez! 🐍

**Questions?** Dites-moi le numéro de l'étape où vous êtes bloqué!
