# ✅ CHECKLIST COMPLET - WISSALBOIS → PYTHONANYWHERE

## 📋 AVANT UPLOAD (Vérifier localement)

```
Backend Django:
  □ erp/settings.py      - Adapté pour PythonAnywhere ✓
  □ erp/wsgi.py          - Présent et bon
  □ manage.py            - Présent
  □ requirements.txt    - Avec toutes dépendances

Frontend React:
  □ frontend/package.json - Correct
  □ frontend/vite.config.ts - Configuré
  □ frontend/src/        - Code React complete

Configuration:
  □ .env.example        - Variables d'env
  □ Procfile            - Config Render
  □ runtime.txt         - Version Python
  □ netlify.toml        - Config Netlify
  □ build.sh            - Script migrate/collectstatic
  □ .gitignore          - Fichiers ignorés

Modules ERP:
  □ apps/accounts/      - Authentification
  □ apps/dashboard/     - Dashboard
  □ apps/inventory/     - Stocks
  □ apps/sales/         - Ventes
  □ apps/purchases/     - Achats
  □ apps/production/    - Production
  □ apps/accounting/    - Comptabilité
  □ apps/hr/            - RH
  □ apps/partners/      - Partenaires
```

---

## 🚀 UPLOAD GITHUB (5-10 MIN)

```
Repo: https://github.com/AZAS1997/WissalBois

□ Ouvrir le repo GitHub
□ Click "Add file" → "Upload files"
□ Drag & drop TOUS les dossiers (erp, frontend, apps, etc)
□ Drag & drop TOUS les fichiers de config
□ Message de commit: "Initial import: Django ERP + React Vite"
□ Click "Commit changes"
□ ATTENDRE 2-3 minutes
□ Vérifier tous les fichiers sont présents
```

---

## 🐍 PYTHONANYWHERE SETUP (20 MIN)

```
1. Créer compte gratuit:
   □ Allez à: https://www.pythonanywhere.com
   □ Sign up
   □ Vérifier email
   □ Notez votre USERNAME

2. Créer Web App Django:
   □ Dashboard → Web
   □ Click: "+ Add a new web app"
   □ Python 3.10 (ou 3.11)
   □ Framework: Django
   □ Laisser defaults

3. Cloner repo GitHub:
   □ Ouvrir Console Bash dans PythonAnywhere
   □ Exécuter:
	 - cd ~
	 - rm -rf mysite
	 - git clone https://github.com/AZAS1997/WissalBois.git mysite
	 - cd mysite

4. Installer dépendances:
   □ workon mysite
   □ pip install --upgrade pip
   □ pip install -r requirements_pythonanywhere.txt

5. Migrations & Static:
   □ python manage.py migrate
   □ python manage.py createsuperuser
   □ python manage.py collectstatic --noinput

6. Configurer WSGI:
   □ Dashboard Web → mysite.pythonanywhere.com
   □ Scroll: "WSGI configuration file"
   □ Click le lien (.../wsgi_config.py)
   □ Remplacer le contenu (voir PYTHONANYWHERE_DEPLOY_COMPLET.md)
   □ Générer SECRET_KEY (voir guide)
   □ Remplacer USERNAME partout
   □ Click "Save"

7. Configurer paths:
   □ Source code: /home/USERNAME/mysite
   □ Working directory: /home/USERNAME/mysite
   □ Virtualenv: /home/USERNAME/.virtualenvs/mysite

8. Reload Web App:
   □ Click bouton vert "Reload"
   □ Attendre 10 sec

9. Tester:
   □ Allez à: https://USERNAME.pythonanywhere.com/api/
   □ Devrait afficher une réponse (Auth error = OK!)
   □ Allez à: https://USERNAME.pythonanywhere.com/admin/
   □ Login avec superuser créé
```

---

## 🌐 NETLIFY SETUP (10 MIN)

```
Frontend React Netlify:

1. Créer compte:
   □ https://www.netlify.com
   □ Sign up avec GitHub

2. Lier repo:
   □ Click "Connect to Git"
   □ Choisir GitHub
   □ Sélectionner repo: WissalBois

3. Configure build:
   □ Base directory: frontend
   □ Build command: npm run build
   □ Publish directory: dist

4. Environment variables:
   □ Click "Build & deploy" → "Environment"
   □ Ajouter:
	 - VITE_API_URL = https://USERNAME.pythonanywhere.com
	 (Remplacer USERNAME!)

5. Deploy:
   □ Click "Deploy site"
   □ Attendre ~3 min
   □ Copier l'URL Netlify générée

6. Tester:
   □ Allez à: https://your-site.netlify.app
   □ Devrait charger l'interface React
   □ Login avec admin/password créé
```

---

## 🔗 URLS FINALES

Une fois tout fini:

```
Backend API:        https://USERNAME.pythonanywhere.com
Backend Admin:      https://USERNAME.pythonanywhere.com/admin
API Endpoints:      https://USERNAME.pythonanywhere.com/api/

Frontend:           https://your-site.netlify.app
Frontend Login:     https://your-site.netlify.app/login
```

---

## ⚠️ POINTS CRITIQUES

```
❌ NE PAS:
  - Commiter .env (jamais!)
  - Utiliser SECRET_KEY par défaut
  - Laisser DEBUG=True en production
  - Partager les mots de passe

✅ FAIRE:
  - Générer SECRET_KEY unique
  - DEBUG=False sur PythonAnywhere
  - Variables d'env différentes par env
  - Backups réguliers
  - Tester localement d'abord
```

---

## 📞 DÉPANNAGE RAPIDE

| Problème | Solution |
|----------|----------|
| **500 Error** | Vérifiez WSGI file, SECRET_KEY, migrations |
| **API 404** | Vérifiez ALLOWED_HOSTS, CORS, URLs |
| **Frontend blanc** | Vérifiez VITE_API_URL dans Netlify |
| **Admin pas d'accès** | Recréez superuser: `python manage.py createsuperuser` |
| **Static files 404** | Recréez: `python manage.py collectstatic --noinput` |

---

## ✨ SUCCÈS!

Une fois tout fonctionnel:

```
✓ Backend en ligne (PythonAnywhere)
✓ Frontend en ligne (Netlify)
✓ API fonctionnelle
✓ Admin accessible
✓ Login possible
✓ Modules ERP opérationnels
```

**Bravo! Votre ERP est en production!** 🎉

---

## 📚 GUIDES DE RÉFÉRENCE

```
- PYTHONANYWHERE_DEPLOY_COMPLET.md   → Guide détaillé PythonAnywhere
- PYTHONANYWHERE_SETTINGS.md          → Config settings
- UPLOAD_GITHUB_WISSALBOIS.md         → Upload GitHub
- README_WISSALBOIS.md                → Général
```

**Allez-y! C'est parti!** 🚀
