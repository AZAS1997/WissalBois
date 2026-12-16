# 🚀 UPLOADER VOTRE CODE SUR GITHUB - SANS GIT (10 MIN)

## Le problème:
```
❌ Code local seulement (votre ordi)
❌ GitHub repo vide
❌ Railway cherche du code → pas trouve → erreur 404
```

## La solution:
```
✅ Upload le code via le web GitHub (drag-drop)
✅ Railway va voir le code
✅ Railway va déployer automatiquement
```

---

## ÉTAPE 1: Créer un dépôt GitHub (3 min)

### Allez ici:
```
https://github.com/new
```

### Remplissez:
```
Repository name: wissal-bois-erp
Description: ERP App - Django + React
Visibility: PUBLIC ✅
Initialize with: Ne rien cocher! ❌
```

### Cliquez: **Create repository**

**Vous obtenez une URL vide:**
```
https://github.com/YOUR_USERNAME/wissal-bois-erp
```

✅ **REPO CRÉÉ MAIS VIDE**

---

## ÉTAPE 2: Uploader le code (7 min)

### Sur la page du repo vide, cherchez:
```
"Add file" dropdown
	↓
Click "Upload files"
```

### Maintenant drag-drop VOS FICHIERS:

**OUVREZ l'explorateur fichiers** → votre projet `wissal-bois-erp-main`

**Sélectionnez TOUS ces dossiers/fichiers:**

```
✅ UPLOAD CES DOSSIERS:
  ├─ erp/                    (backend Django)
  ├─ frontend/               (React + Vite)
  ├─ accounts/               (si existe)
  ├─ dashboard/              (si existe)
  ├─ inventory/              (si existe)
  ├─ sales/                  (si existe)
  ├─ purchases/              (si existe)
  ├─ production/             (si existe)
  ├─ accounting/             (si existe)
  └─ hr/                     (si existe)

✅ UPLOAD CES FICHIERS:
  ├─ Procfile                ⭐ CRITIQUE!
  ├─ build.sh                ⭐ CRITIQUE!
  ├─ requirements.txt         ⭐ CRITIQUE!
  ├─ runtime.txt             ⭐ CRITIQUE!
  ├─ netlify.toml
  ├─ manage.py
  ├─ .gitignore
  ├─ .env.example
  └─ README.md

❌ NE PAS UPLOADER:
  ├─ .env                    (secrets!)
  ├─ .vs/                    (IDE temp)
  ├─ venv/ ou env/           (virtual env)
  ├─ frontend/node_modules/  (npm will rebuild)
  ├─ frontend/dist/          (npm will rebuild)
  ├─ __pycache__/            (Python compiled)
  └─ *.db, *.sqlite3         (local database)
```

### Comment faire le drag-drop:

**Option A (le plus simple):**
1. Ouvrez deux fenêtres côte à côte:
   - Fenêtre 1: GitHub (page "Upload files")
   - Fenêtre 2: Explorateur fichiers (votre projet)
2. Depuis Explorateur: sélectionnez les dossiers/fichiers ci-dessus
3. Traînez vers la fenêtre GitHub
4. GitHub affiche "Drag additional files here or click to upload"
5. Lâchez → fichiers s'uploadent

**Option B (si drag-drop ne marche pas):**
1. Sur la page GitHub "Upload files"
2. Click "choose your files"
3. Sélectionnez fichiers un par un
4. Upload (plus lent mais marche toujours)

### Commit message:
```
Initial commit: Wissal Bois ERP - Production Ready
```

### Click: **Commit changes**

---

## VÉRIFICATION (1 min)

Après upload, vous devez voir sur GitHub:

```
✅ erp/                    Folder
✅ frontend/               Folder
✅ accounts/               Folder
✅ Procfile                File
✅ build.sh                File
✅ requirements.txt        File
✅ runtime.txt             File
✅ netlify.toml            File
✅ manage.py               File
✅ README.md               File
```

**Si vous voyez ça → c'est BON!** ✅

---

## ÉTAPE 3: Railway va auto-déployer (10 min)

Une fois tous les fichiers uploadés:

1. Va à: https://railway.app
2. Ton projet "wissal-bois-erp" va se mettre à jour
3. Railway détecte le nouveau code
4. Railway auto-rebuild et auto-deploy
5. Attends 5-10 min
6. Status passe à 🟢 Running

---

## VÉRIFIER QUE ÇA MARCHE

Après le déploiement Railway:

```
Va à: https://your-app.up.railway.app/api/
```

**Tu dois voir:**
- Soit la page DRF API
- Soit pas d'erreur "Not Found"

**Si tu vois toujours "Not Found":**
→ Relancez l'agent avec le message d'erreur exact

---

## Si drag-drop ne marche pas

**Alternative: GitHub Desktop**

1. Télécharger: https://desktop.github.com
2. File → Clone Repository → Select wissal-bois-erp
3. Copier vos fichiers dans le dossier cloné
4. GitHubDesktop: "Commit to main"
5. "Publish branch"
6. Attend 10 sec
7. GitHub affiche le code
8. Railway auto-redeploy

---

## RÉSUMÉ ULTRA-RAPIDE

```
1. Allez https://github.com/new
2. Créez repo "wissal-bois-erp" PUBLIC
3. Click "Upload files"
4. Drag-drop tous vos fichiers (sauf .env, node_modules, .vs/, dist/)
5. Commit message: "Initial commit"
6. Click Commit
7. Attendez 2-3 min
8. Railway auto-déploie
9. Attendez 5-10 min
10. Accédez https://your-app.up.railway.app/api/
11. ✅ SUCCESS!
```

---

## 🎯 VOUS ÊTES ICI MAINTENANT

```
❌ Code local, GitHub vide
   ↓ (Après upload)
✅ Code sur GitHub, Railway déploie
   ↓ (Après 10 min)
✅ App live sur https://your-app.up.railway.app
```

**Allez-y! C'est la dernière étape avant le succès!** 🚀

---

## BESOIN D'AIDE?

Si drag-drop bloque:
- Essayez GitHub Desktop (voir "Alternative" ci-dessus)
- Ou relancez l'agent pour une aide en temps réel

**C'est rapide! 10 min max!** ⏱️
