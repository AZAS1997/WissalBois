# 🎯 START HERE - WissalBois sur PythonAnywhere + Netlify

## 📌 SITUATION ACTUELLE

```
✓ Projet Django ERP complet
✓ Code prêt pour production
✓ Repo GitHub: https://github.com/AZAS1997/WissalBois
✓ Configuration PythonAnywhere: settings.py adapté
✓ Documentation complète créée
```

---

## 🚀 3 ÉTAPES SIMPLES

### ÉTAPE 1️⃣: UPLOAD SUR GITHUB (5 MIN)

**Lire**: `UPLOAD_GITHUB_WISSALBOIS.md`

```
1. Allez à: https://github.com/AZAS1997/WissalBois
2. Click "Add file" → "Upload files"
3. Drag & drop:
   - Dossiers: erp/, frontend/, apps/
   - Fichiers: manage.py, requirements.txt, .env.example, etc
4. Message: "Initial import: Django ERP + React Vite"
5. Commit!
```

**Temps**: 5 minutes

---

### ÉTAPE 2️⃣: PYTHONANYWHERE SETUP (20 MIN)

**Lire**: `PYTHONANYWHERE_DEPLOY_COMPLET.md`

```
1. Créer compte gratuit: https://www.pythonanywhere.com
2. Créer Web App Django (Python 3.10)
3. Git clone le repo GitHub
4. pip install -r requirements_pythonanywhere.txt
5. python manage.py migrate
6. python manage.py createsuperuser
7. Configurer WSGI file (voir guide)
8. Reload
9. Tester: https://USERNAME.pythonanywhere.com/api/
```

**Temps**: 20 minutes

---

### ÉTAPE 3️⃣: NETLIFY SETUP (10 MIN)

**Lire**: `NETLIFY_FRONTEND_SETUP.md` (à créer en bas)

```
1. Créer compte: https://www.netlify.com (GitHub login)
2. Connecter repo WissalBois
3. Build: frontend/
4. Publish: dist/
5. Ajouter VITE_API_URL = https://USERNAME.pythonanywhere.com
6. Deploy
7. Tester le frontend
```

**Temps**: 10 minutes

---

## 📂 FICHIERS DE RÉFÉRENCE

```
📌 Priorité 1 (Commencer ici):
  1. UPLOAD_GITHUB_WISSALBOIS.md          ← Uploader le code
  2. PYTHONANYWHERE_DEPLOY_COMPLET.md     ← Mettre en ligne backend
  3. NETLIFY_FRONTEND_SETUP.md            ← Mettre en ligne frontend

📌 Référence (Si besoin):
  - CHECKLIST_WISSALBOIS_TO_PROD.md       ← Checklist complète
  - PYTHONANYWHERE_SETTINGS.md            ← Détails settings.py
  - README_WISSALBOIS.md                  ← Vue d'ensemble
  - REQUIREMENTS_EXPLANATION.md           ← Dépendances
```

---

## 🎯 RÉSULTAT FINAL

Une fois les 3 étapes faites:

```
API Backend:   https://USERNAME.pythonanywhere.com/api/
Admin Panel:   https://USERNAME.pythonanywhere.com/admin/
Frontend:      https://your-site.netlify.app
Login:         Utilisateur créé avec python manage.py createsuperuser
```

---

## ⚡ SUPER RÉSUMÉ

| Étape | Action | Lien | Temps |
|-------|--------|------|-------|
| **1** | Upload GitHub | UPLOAD_GITHUB_WISSALBOIS.md | 5 min |
| **2** | Backend PythonAnywhere | PYTHONANYWHERE_DEPLOY_COMPLET.md | 20 min |
| **3** | Frontend Netlify | NETLIFY_FRONTEND_SETUP.md | 10 min |

**Total**: ~35 minutes pour avoir un ERP en ligne! 🎉

---

## 🔐 IMPORTANT - SÉCURITÉ

```
⚠️ AVANT DE COMMENCER:

□ Ne JAMAIS uploader .env
□ Générer SECRET_KEY unique (python one-liner)
□ DEBUG = False en production
□ Mots de passe forts pour superuser
□ VITE_API_URL = URL PythonAnywhere réelle
```

---

## ❓ EN CAS DE PROBLÈME

```
1. Vérifier logs PythonAnywhere:
   Dashboard → Web → mysite → Error log

2. Vérifier frontend Netlify:
   Deploys → Build logs

3. Lire le guide correspondant (liens ci-dessus)

4. Chercher "DÉPANNAGE" dans les guides
```

---

## 💬 STRUCTURE DES GUIDES

Chaque guide a:
```
✓ Étapes numérotées et claires
✓ Commandes exactes à copier-coller
✓ Points d'attention ⚠️
✓ Vérifications ✅
✓ Dépannage ❓
```

---

## 🚀 C'EST PARTI!

**Commencez par**: `UPLOAD_GITHUB_WISSALBOIS.md`

Dites-moi si vous êtes bloqué quelque part! 📞

---

## 📊 PROGRESS TRACKING

Marquez votre progression:

```
Backend:
  □ Code sur GitHub
  □ PythonAnywhere compte créé
  □ Repo cloné
  □ Dépendances installées
  □ Migrations exécutées
  □ WSGI configuré
  □ URL accessible

Frontend:
  □ Netlify compte créé
  □ Repo connecté
  □ Build configuré
  □ VITE_API_URL défini
  □ Déployé
  □ URL accessible
```

**Allez-y!** 🎯
