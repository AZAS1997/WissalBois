# ✅ FILES À UPLOADER SUR GITHUB

## 📂 STRUCTURE À UPLOADER

```
wissal-bois-erp/
├── erp/                          ✅ UPLOAD (backend Django)
│   ├── settings.py               ✅
│   ├── wsgi.py                   ✅
│   ├── urls.py                   ✅
│   └── ...
├── frontend/                     ✅ UPLOAD (React/Vite)
│   ├── src/                      ✅
│   ├── package.json              ✅
│   ├── vite.config.ts            ✅
│   └── ...
├── staticfiles/                  ❌ SKIP (généré au déploiement)
├── media/                        ❌ SKIP (uploads utilisateurs)
├── .env                          ❌ SKIP (secrets locaux)
├── .env.example                  ✅ UPLOAD (template)
├── .gitignore                    ✅ UPLOAD
├── .vs/                          ❌ SKIP (IDE temporaire)
├── .vscode/                      ⚠️  Optionnel
├── build.sh                      ✅ UPLOAD (build Railway)
├── Procfile                      ✅ UPLOAD (config Railway)
├── requirements.txt              ✅ UPLOAD (dépendances)
├── runtime.txt                   ✅ UPLOAD (version Python)
├── netlify.toml                  ✅ UPLOAD (config Netlify)
├── README.md                     ✅ UPLOAD
├── manage.py                     ✅ UPLOAD (Django CLI)
└── db.sqlite3                    ❌ SKIP (base de données locale)
```

---

## 🎯 MINIMUM À UPLOADER (priorité)

**ESSENTIELS** (sans ça, ça ne marche pas):
- ✅ `erp/` (backend entier)
- ✅ `frontend/` (frontend entier)
- ✅ `Procfile`
- ✅ `build.sh`
- ✅ `requirements.txt`
- ✅ `runtime.txt`
- ✅ `netlify.toml`
- ✅ `manage.py`
- ✅ `.gitignore`

**RECOMMANDÉS** (une bonne pratique):
- ✅ `.env.example` (template)
- ✅ `README.md` (doc)

---

## 🚫 NE PAS UPLOADER

```
❌ .env                (secrets locaux - exposés!)
❌ .env.local          (secrets locaux)
❌ .vs/                (IDE VS, verrouillé)
❌ venv/               (virtualenv local)
❌ env/                (virtualenv local)
❌ .venv/              (virtualenv local)
❌ node_modules/       (frontend installe npm run)
❌ frontend/dist/      (frontend rebuild)
❌ *.log               (logs locaux)
❌ .pytest_cache/      (tests locaux)
❌ .coverage           (coverage local)
❌ __pycache__/        (compiled Python)
❌ *.pyc               (compiled Python)
❌ *.db                (bases de données locales)
❌ db.sqlite3          (base de données locale)
❌ staticfiles/        (Railway rebuild)
❌ media/              (uploads utilisateurs - à mettre en S3 si besoin)
```

---

## 📤 ÉTAPES UPLOAD (GitHub Web UI)

### 1. Aller sur votre repo
```
https://github.com/YOUR_USERNAME/wissal-bois-erp
```

### 2. Cliquer "Add file" → "Upload files"

### 3. Drag-drop ou Browse:
Les fichiers ci-dessus (✅ UPLOAD)

### 4. Commit message:
```
Initial commit: Django ERP + React frontend ready for production
```

### 5. Cliquer "Commit changes"

---

## ✅ VÉRIFICATION

Après upload, GitHub doit montrer:
```
wissal-bois-erp/
  erp/                  ✅ visible
  frontend/             ✅ visible
  Procfile              ✅ visible
  build.sh              ✅ visible
  requirements.txt      ✅ visible
  netlify.toml          ✅ visible
  README.md             ✅ visible
```

Si vous voyez ça → **c'est bon!** 🎉

---

## 🔐 SÉCURITÉ

✅ `.env` est dans `.gitignore` → pas uploadé
✅ `.vs/` est dans `.gitignore` → pas uploadé
✅ `node_modules/` est dans `.gitignore` → pas uploadé
✅ `venv/` est dans `.gitignore` → pas uploadé

= **Secrets sont SÛRS** 🔒

Les variables d'env sont **configurées sur Railway/Netlify**, pas dans le repo.

---

**Prêt? → Allez à `DEPLOY_WEB_MANUEL.md`** 🚀
