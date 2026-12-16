# 🚀 Guide de Push sur GitHub

## Prérequis
1. **Installer Git** : https://git-scm.com/downloads
2. **Avoir un compte GitHub** : https://github.com
3. **Créer un nouveau repo** sur GitHub (sans Initialize README)

## Étapes pour pousser votre projet

### 1️⃣ Initialiser Git (si pas encore fait)
```bash
cd C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main
git init
```

### 2️⃣ Ajouter tous les fichiers
```bash
git add .
```

### 3️⃣ Faire un commit initial
```bash
git commit -m "Production ready: Ajouter fichiers de déploiement (build.sh, Procfile, netlify.toml)"
```

### 4️⃣ Ajouter le remote GitHub
Remplacez `USERNAME` et `REPO` par vos infos :
```bash
git branch -M main
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```

### 5️⃣ (Alternative) Si vous avez SSH configuré
```bash
git remote add origin git@github.com:USERNAME/REPO.git
git push -u origin main
```

---

## ✅ Fichiers créés pour la production

- ✅ `requirements.txt` - Dépendances Python updatées
- ✅ `build.sh` - Script de build automatisé
- ✅ `Procfile` - Configuration Render (web, worker, beat)
- ✅ `runtime.txt` - Version Python (3.12.7)
- ✅ `.env.example` - Variables d'environnement requises
- ✅ `erp/settings.py` - Configuration production Django
- ✅ `frontend/vite.config.ts` - Configuration build React
- ✅ `netlify.toml` - Configuration Netlify frontend

---

## 🔒 Avant de push : Vérifier .gitignore

Assurez-vous que `.gitignore` contient :
```
# Environment
.env
.env.local
*.env

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
venv/
env/
ENV/

# Django
*.log
db.sqlite3
/media/
/staticfiles/

# Node
node_modules/
npm-debug.log
dist/

# IDE
.vscode/
.idea/
*.swp
.DS_Store
```

---

## 📋 Checklist avant le déploiement

- [ ] Tous les secrets dans `.env.local` (jamais commiter)
- [ ] `DEBUG=False` en production
- [ ] `ALLOWED_HOSTS` configurés correctement
- [ ] Base de données PostgreSQL créée
- [ ] Redis disponible pour Celery
- [ ] Build frontend teste (✅ fait)
- [ ] Code pushe sur GitHub

