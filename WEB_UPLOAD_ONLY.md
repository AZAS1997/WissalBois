# 🖥️ UPLOADER LE CODE - JUSTE AVEC LE NAVIGATEUR WEB

## Pas besoin de GitHub Desktop, pas besoin de Git!

Juste votre navigateur web + un drag-drop = Job done! ✅

---

## ÉTAPE 1: Ouvrir GitHub dans votre navigateur

### Allez ici:
```
https://github.com/new
```

### Créer le repo:
- **Repository name**: `wissal-bois-erp`
- **Description**: `ERP App - Django + React`  
- **Visibility**: Select "Public" ✅
- **Initialize with**: ❌ Ne rien cocher
- **Click**: "Create repository"

### Vous obtenez une page VIDE avec ce bouton:
```
"Add file" dropdown button
```

---

## ÉTAPE 2: Préparer vos fichiers LOCAUX

### Ouvrir l'Explorateur Fichiers (Windows):
```
Press: Windows Key + E
Naviguez à: C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main
```

### Vous voyez vos dossiers/fichiers:
```
📁 erp/
📁 frontend/
📁 accounts/
📁 dashboard/
... etc ...
📄 Procfile
📄 build.sh
📄 requirements.txt
📄 runtime.txt
📄 netlify.toml
📄 manage.py
... etc ...
```

---

## ÉTAPE 3: DRAG-DROP les fichiers

### Arrange les deux fenêtres côte-à-côte:
```
Côté gauche: Explorateur Fichiers (vos fichiers)
Côté droit:  Page GitHub (repo vide)
```

### Maintenant: sélectionnez et traînez

**SÉLECTIONNER ces dossiers:**
```
✅ erp/
✅ frontend/
✅ accounts/
✅ dashboard/
✅ inventory/
✅ sales/
✅ purchases/
✅ production/
✅ accounting/
✅ hr/

(Ou tous les dossiers qui existent dans votre projet)
```

**SÉLECTIONNER ces fichiers critiques:**
```
✅ Procfile              ← MUST HAVE!
✅ build.sh              ← MUST HAVE!
✅ requirements.txt      ← MUST HAVE!
✅ runtime.txt           ← MUST HAVE!
✅ netlify.toml
✅ manage.py
✅ .gitignore
✅ .env.example
✅ README.md
```

### Comment sélectionner plusieurs fichiers:
```
1. Click le premier
2. Hold CTRL + Click les autres
3. Tous les fichiers sont surlignés en bleu
```

### Traîner vers GitHub:
```
1. Keep CTRL held
2. Drag les fichiers sélectionnés
3. Drop-les sur le "Upload files" zone in GitHub
4. Les fichiers affichent "Uploading..."
5. Attendre que tout soit upload
```

---

## ÉTAPE 4: Commit sur GitHub

Une fois tous uploadés, vous voyez:

```
"Commit changes" button
Message pré-rempli: "Add files via upload"
```

### Changez le message (recommended):
```
Initial commit: Wissal Bois ERP - Production Ready
```

### Click:
```
"Commit changes"
```

---

## ÉTAPE 5: Vérifier que ça marche

Après commit, vous retournez à la page GitHub.

**Vous devez voir:**
```
✅ erp/                Folder
✅ frontend/           Folder
✅ accounts/           Folder
...
✅ Procfile            File
✅ build.sh            File
✅ requirements.txt    File
✅ runtime.txt         File
✅ netlify.toml        File
✅ manage.py           File
✅ README.md           File
```

**Si vous voyez ça → SUCCÈS!** ✅

---

## ÉTAPE 6: Railway auto-déploie

Maintenant que le code est sur GitHub:

1. **Allez à**: https://railway.app
2. **Login** avec GitHub
3. **Votre projet**: "wissal-bois-erp"
4. **Observez le status**:
   - 🟡 Building → wait 5-10 min
   - 🟢 Running → DONE!

---

## ÉTAPE 7: Test final

Une fois Railway dit 🟢 Running:

```
Allez à: https://your-app.up.railway.app/api/
```

**Vous doit voir:**
- Soit: Page "DRF API" (success!)
- Soit: Pas "Not Found" (success!)

**Si vous voyez "Not Found" encore:**
- Allez à Railway dashboard
- Click "Logs" tab
- Check s'il y a une erreur rouge
- Relancez moi avec le message!

---

## 🎯 RÉSUMÉ (5 minutes):

```
1. https://github.com/new
2. Create repo "wissal-bois-erp" (PUBLIC)
3. Ouvrir Explorateur Fichiers côté-à-côté
4. Drag-drop: erp/, frontend/, Procfile, build.sh, requirements.txt, etc
5. Commit message: "Initial commit"
6. Click: "Commit changes"
7. GitHub affiche votre code
8. Railway auto-redéploie (5-10 min)
9. ✅ DONE!
```

---

## ⚠️ ATTENTION

**NE PAS DRAG-DROP:**
- ❌ .env          (secrets!)
- ❌ .vs/          (IDE files)
- ❌ venv/ ou env/ (virtualenv)
- ❌ node_modules/ (npm will rebuild)
- ❌ __pycache__/  (Python compiled)
- ❌ *.db, *.sqlite3 (local database)

**Votre .gitignore prévient ça, mais juste au cas...**

---

## 🚀 ALLONS-Y!

**MAINTENANT**:
1. Ouvrez: https://github.com/new
2. Créez repo
3. Drag-drop vos fichiers
4. Commit
5. Relax! Railway déploie auto! 🍕

**Questions?** Relancez-moi, je vais vous aider! 💪

C'est SUPER simple! Vous pouvez le faire! 🎉
