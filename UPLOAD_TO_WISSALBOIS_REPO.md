# 📤 UPLOADER LE PROJET SUR LE NOUVEAU REPO WISSALBOIS

## ✅ PRÉREQUIS COMPLÉTÉS

```
✓ Projet Django ERP complet
✓ Frontend React + Vite
✓ Settings adapté pour PythonAnywhere
✓ Requirements optimisés
```

---

## 🎯 ÉTAPES SIMPLES (SUR LE WEB)

### ÉTAPE 1: Créer repo GitHub

1. Allez à: **https://github.com/new**
2. **Repository name**: `wissalbois`
3. **Description**: "Wissal Bois ERP - Django + React"
4. **Public**: ✓ Coché
5. **Click**: "Create repository"

**Copier l'URL**: `https://github.com/AZAS1997/wissalbois.git`

---

### ÉTAPE 2: Uploader via Web (Sans Git CLI)

1. Ouvrir le repo nouvellement créé:
   ```
   https://github.com/AZAS1997/wissalbois
   ```

2. Click: **"uploading an existing file"** (ou "Add file" → "Upload files")

3. **Sélectionner TOUS les fichiers du projet local**:
   ```
   C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main\
   ```

---

## 📁 FICHIERS À UPLOADER

### Dossiers principaux:
```
✓ erp/              (Django backend)
✓ frontend/         (React + Vite)
✓ apps/             (Modules Django)
✓ static/           (Fichiers statiques)
✓ media/            (Fichiers uploadés)
```

### Fichiers configuration:
```
✓ manage.py
✓ requirements.txt
✓ requirements_pythonanywhere.txt
✓ Procfile
✓ runtime.txt
✓ .env.example
✓ netlify.toml
✓ build.sh
✓ .gitignore
```

### Documentation nouveau:
```
✓ PYTHONANYWHERE_DEPLOY_COMPLET.md
✓ PYTHONANYWHERE_SETTINGS.md
✓ REQUIREMENTS_EXPLANATION.md
```

---

## 🚨 NE PAS UPLOADER

```
✗ .env (jamais!)
✗ __pycache__/
✗ *.pyc
✗ node_modules/
✗ .venv/ ou venv/
✗ db.sqlite3 (si local)
✗ .vs/ (VS Code config)
✗ .vscode/
✗ .idea/
```

**Ces fichiers sont ignorés par `.gitignore`** ✓

---

## 💻 ALTERNATIVE: UPLOAD VIA POWERSHELL

Si vous avez **GitHub Desktop** installé:

```powershell
# 1. Cloner repo vide
git clone https://github.com/AZAS1997/wissalbois.git wissalbois-repo
cd wissalbois-repo

# 2. Copier fichiers du projet
Copy-Item -Path "C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main\*" -Destination . -Recurse -Force

# 3. Ajouter et commit
git add .
git commit -m "Initial import: Django ERP + React Vite"
git push origin main
```

---

## ✅ VÉRIFICATION

Une fois uploadé, le repo doit contenir:

```
wissalbois/
├── erp/
│   ├── settings.py          ✓ Adapté PythonAnywhere
│   ├── wsgi.py
│   └── ...
├── frontend/
│   ├── src/
│   ├── vite.config.ts
│   └── package.json
├── apps/
│   ├── accounts/
│   ├── dashboard/
│   ├── inventory/
│   └── ...
├── manage.py
├── requirements.txt
├── requirements_pythonanywhere.txt
├── Procfile
├── runtime.txt
├── .env.example
├── netlify.toml
├── build.sh
├── .gitignore
└── README.md
```

---

## 🎉 APRÈS UPLOAD

Une fois sur GitHub:

```
1. Repo prêt pour PythonAnywhere
2. URL: https://github.com/AZAS1997/wissalbois
3. Clone command: git clone https://github.com/AZAS1997/wissalbois.git
4. Prêt pour déployer!
```

---

## 📌 PROCHAINES ÉTAPES

1. **Uploader sur GitHub** (ce guide)
2. **Créer compte PythonAnywhere** (gratuit)
3. **Cloner repo** dans PythonAnywhere
4. **Configurer Web App Django**
5. **Tester URL en ligne**

---

## ❓ BESOIN D'AIDE?

- **Gif d'upload web**: Cherchez "GitHub drag and drop upload"
- **Problème Git**: Installer Git CLI via winget ou Chocolatey
- **Questions?** Dites-moi à quelle étape vous êtes bloqué!

**C'est parti!** 🚀
