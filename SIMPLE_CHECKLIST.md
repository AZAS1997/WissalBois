# ✅ CHECKLIST UPLOAD CODE → DEPLOY

## ÉTAPE 1: GitHub Repo

```
□ Allez: https://github.com/new
□ Name: wissal-bois-erp
□ PUBLIC ✅
□ Click: Create repository
□ Vous obtenez: https://github.com/USERNAME/wissal-bois-erp
```

**Status après:** ✅ Repo créé (mais vide)

---

## ÉTAPE 2: Uploader code

```
□ Sur la page GitHub vide
□ Click: "Add file" → "Upload files"
□ Drag-drop les dossiers/fichiers (voir liste ci-dessous)
□ Commit message: "Initial commit"
□ Click: Commit changes
```

**Fichiers à upload** (copie-colle cette liste):

```
DOSSIERS:
  erp/
  frontend/
  accounts/
  dashboard/
  inventory/
  sales/
  purchases/
  production/
  accounting/
  hr/
  (ou vérifiez votre structure locale)

FICHIERS CRITIQUES:
  Procfile              ← IMPORTANT!
  build.sh              ← IMPORTANT!
  requirements.txt      ← IMPORTANT!
  runtime.txt           ← IMPORTANT!
  netlify.toml
  manage.py
  .gitignore
  .env.example
  README.md
```

**Status après:** ✅ Code sur GitHub

---

## ÉTAPE 3: Vérifier GitHub

```
□ Allez à: https://github.com/YOUR_USERNAME/wissal-bois-erp
□ Voyez-vous les dossiers (erp/, frontend/)?
□ Voyez-vous Procfile, build.sh, requirements.txt?
```

**Status:** ✅ Tout visible → GO NEXT

---

## ÉTAPE 4: Railway auto-déploie

```
□ Allez: https://railway.app
□ Login GitHub
□ Select projet: wissal-bois-erp
□ Observez le status
□ Si 🟡 Building → wait 5-10 min
□ Si 🔴 Failed → cherchez l'erreur (Logs tab)
□ Si 🟢 Running → NEXT!
```

**Status:** ✅ Backend déployé

---

## ÉTAPE 5: Test

```
□ Allez: https://your-app.up.railway.app/api/
□ Voyez-vous le page DRF (pas "Not Found")?
```

**Status:** ✅ Backend fonctionne!

---

## RÉSULTAT FINAL

```
✅ Code sur GitHub
✅ Backend déployé sur Railway
✅ Frontend déployé sur Netlify (si fait avant)
✅ URLs publiques prêtes!

Frontend: https://your-app.netlify.app
Backend:  https://your-app.up.railway.app
Admin:    https://your-app.up.railway.app/admin/
```

---

## SI BLOQUÉ

**Error: "Not Found" encore?**

1. Vérifiez GitHub: Procfile et build.sh visibles?
2. Vérifiez Railway Logs: y-a-t-il une erreur rouge?
3. Relancez l'agent avec l'erreur exacte

**Help:** FIX_RAILWAY_NOW.md ou RAILWAY_QUICK_FIXES.md

---

## PRÊT?

Commencez par: **GITHUB_UPLOAD_CODE_NOW.md**

C'est simple, c'est rapide, ça marche! 🚀
