# 🚀 LANCER LE DÉPLOIEMENT - GUIDE D'ACTION

```
╔══════════════════════════════════════════════════════════════╗
║  ✅ PROJECT READY - 100% WEB-BASED DEPLOYMENT (NO GIT CLI)  ║
╚══════════════════════════════════════════════════════════════╝
```

---

## 📋 CE QUI VOUS ATTEND

**3 étapes simples en 1-2 heures:**

1. **📦 Upload code → GitHub** (5-10 min)
2. **🎨 Deploy frontend → Netlify** (10-15 min)
3. **⚙️  Deploy backend → Railway** (20-30 min)

**Total = ~1 heure** ⏱️

**Résultat = 2 URLs publiques:**
- `https://your-app.netlify.app` (Frontend)
- `https://your-app.up.railway.app` (Admin/API)

---

## 📖 À LIRE DANS CET ORDRE

### 1️⃣ **DEPLOY_WEB_MANUEL.md** ← LIRE D'ABORD
   - Instructions pas à pas pour GitHub/Netlify/Railway
   - Explique comment créer les services
   - Les 3 étapes principales

### 2️⃣ **GITHUB_UPLOAD_CHECKLIST.md** ← RÉFÉRENCE
   - Quels fichiers uploader
   - Quoi ignorer
   - Checklist de sécurité

### 3️⃣ **FREE_HOSTING.md** ← SI BESOIN
   - Comparaison des hébergeurs
   - FAQ
   - Coûts détaillés

---

## 🎯 RÉSUMÉ RAPIDE DES ÉTAPES

### Étape 1: GitHub (5 min)
```bash
1. https://github.com/new
2. Repo name: wissal-bois-erp
3. Public ✅
4. Create (sans initialiser)
5. Add file → Upload files
6. Drag-drop tous les fichiers du checklist
7. Commit
```

### Étape 2: Netlify (10 min)
```bash
1. https://app.netlify.com/signup (GitHub login)
2. Add new site → Import existing project
3. Select: wissal-bois-erp
4. Build: "cd frontend && npm run build"
5. Publish dir: "frontend/dist"
6. Deploy ➜ Copier l'URL
```

### Étape 3: Railway (20 min)
```bash
1. https://railway.app (GitHub login)
2. New Project → Deploy from GitHub
3. Select: wissal-bois-erp
4. Add: PostgreSQL service
5. Variables: DEBUG, SECRET_KEY, ALLOWED_HOSTS, etc
6. Deploy ➜ Copier l'URL
7. Retour Netlify: ajouter VITE_API_URL + redeploy
```

---

## 🔗 LIENS DIRECTS (Ouvrir dans de nouveaux onglets)

**Créer les comptes:**
- 🐙 GitHub: https://github.com/new (créer repo)
- 🎨 Netlify: https://app.netlify.com
- 🚂 Railway: https://railway.app

---

## ✨ CE QUI EST DÉJÀ PRÊT POUR VOUS

✅ **build.sh** - construit Django + React
✅ **Procfile** - configure Railway automatiquement
✅ **requirements.txt** - toutes les dépendances
✅ **netlify.toml** - configure Netlify
✅ **settings.py** - lit DATABASE_URL, SECRET_KEY, etc
✅ **vite.config.ts** - lit VITE_API_URL
✅ .gitignore - exclut `.env`, `node_modules`, `.vs/`, etc.

**= Zéro configuration supplémentaire nécessaire!** 🎉

---

## ⚠️ POINTS IMPORTANTS

1. **VITE_API_URL**: 
   - D'abord laissez-le vide (Netlify par défaut)
   - Après Railway deploy: mettez l'URL Railway
   - Redeploy Netlify

2. **DATABASE_URL**:
   - Railway l'injecte AUTOMATIQUEMENT depuis PostgreSQL
   - Vous n'avez rien à faire

3. **SECRET_KEY**:
   - Générez quelque chose de **random** (~50 caractères)
   - Jamais la même en local et production
   - Admin/admin1234 temporaire → changez-le après!

4. **CORS_ALLOWED_ORIGINS**:
   - Doit être l'URL Netlify exacte
   - Sinon les requêtes frontend → backend seront bloquées

---

## 🆘 SI ÇA BLOQUE

**Erreur "Procfile not found":**
→ Vérifier Procfile existe à la racine du repo GitHub

**Erreur "Build failed":**
→ Lire les logs Railway/Netlify (généralement: env var ou syntax error)

**Erreur CORS:**
→ Vérifier CORS_ALLOWED_ORIGINS dans Railway variables

**Erreur "npm not found":**
→ Railway + Netlify incluent Node automatiquement ✅

---

## 📊 RÉSUMÉ FINAL

| Composant | URL | Coût/mois |
|-----------|-----|-----------|
| **Frontend** | https://your-app.netlify.app | 0€ |
| **Backend** | https://your-app.up.railway.app | 0€ (crédit Railway) |
| **Database** | PostgreSQL Railway | Inclus |
| **Domain** | Votre nom | 0€ (subdomaine) |
| **SSL** | HTTPS | ✅ Inclus |
| **Backups** | Automatiques | ✅ Inclus |

**TOTAL = 0€/mois pour démarrer** 🎉

---

## 🚀 C'EST PARTI!

**Ouvrir:** `DEPLOY_WEB_MANUEL.md` → suivre les 3 étapes → profit! 

**Durée estimée:** 1-2 heures
**Difficulté:** ⭐⭐ Facile (UI web, pas de CLI)
**Résultat:** URL publique + Admin Django live

---

**Vous avez un Python Discord/ Slack / Chat support ?** 
Je reste dispo pour les erreurs lors du déploiement! 💬

**Simon** 🤖
