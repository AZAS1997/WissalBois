# 🚀 DÉPLOIEMENT MANUEL - 3 ÉTAPES (1H)

## ✅ VOUS ÊTES ICI: L'agent va vous guider pas à pas

---

## 📋 ÉTAPE 1: Créer un dépôt GitHub vide (5 min)

### Méthode (SANS Git CLI)
1. Allez: https://github.com/new
2. **Repository name**: `wissal-bois-erp`
3. **Description**: `ERP App - Django + React`
4. **Public** ✅ (pour que Netlify/Railway puissent voir)
5. **Initialize this repository with**: ❌ Ne rien sélectionner
6. Cliquez **Create repository**

### Vous obtenez:
```
https://github.com/YOUR_USERNAME/wissal-bois-erp
```

📌 **Gardez cette URL**, vous en aurez besoin

---

## 📦 ÉTAPE 2: Uploader le code (10 min)

### Option A: Upload simple (PLUS FACILE)
1. Sur votre nouveau repo GitHub, cliquez **Add file** → **Upload files**
2. Traînez-glissez TOUS les fichiers/dossiers du projet local:
   - `erp/` ✅
   - `backend/` ✅ (s'il existe)
   - `frontend/` ✅
   - `Procfile` ✅
   - `build.sh` ✅
   - `requirements.txt` ✅
   - `netlify.toml` ✅
   - `runtime.txt` ✅
   - `.env.example` ✅
   - `README.md` ✅
   - `.gitignore` ✅
   - **PAS**: `.env`, `node_modules/`, `.vs/`, `dist/`, `*.db`
3. Écrivez: `Initial commit`
4. Cliquez **Commit changes**

### Option B: GitHub Desktop (PLUS PRO)
1. Télécharger: https://desktop.github.com
2. **File** → **Clone Repository**
3. Sélectionner le repo `wissal-bois-erp` que vous venez de créer
4. Cloner sur votre ordi
5. Copier les fichiers du projet dedans
6. **Commit to main** + **Publish branch**

---

## 🎨 ÉTAPE 3A: Déployer Frontend (Netlify) - 15 min

### Créer compte Netlify
1. https://app.netlify.com/signup
2. **Sign up with GitHub** ✅
3. Autorisez Netlify à accéder vos repos

### Déployer le frontend
1. Dans Netlify: **Add new site** → **Import an existing project**
2. Sélectionnez `wissal-bois-erp` repo
3. **Branch to deploy**: `main`
4. **Build settings**:
   - Build command: `cd frontend && npm run build`
   - Publish directory: `frontend/dist`
5. Cliquez **Deploy site**

### Attendre (~3-5 min) ⏳

Vous obtenez une URL:
```
https://your-random-name.netlify.app
```

📌 **Gardez cette URL**, vous en aurez besoin pour Railway

---

## ⚙️ ÉTAPE 3B: Déployer Backend (Railway) - 20 min

### Créer compte Railway
1. https://railway.app
2. **GitHub login** ✅

### Importer le repo
1. **New Project** → **Deploy from GitHub repo**
2. Sélectionnez `wissal-bois-erp`
3. Railway lit:
   - ✅ `Procfile` (reconnaît Django)
   - ✅ `runtime.txt` (Python 3.12)
   - ✅ `requirements.txt` (dépendances)

### Ajouter PostgreSQL
1. Dans Railway: **+ Add** → **PostgreSQL**
2. Attendre ~2-3 min (création BD)

### Configurer variables d'env
1. **Your Project** → **Variables**
2. Ajouter:
   ```
   DEBUG=False
   SECRET_KEY=your-secret-key-min-50chars-aleatoire
   ALLOWED_HOSTS=votre-app.up.railway.app
   VITE_API_URL=https://votre-app.up.railway.app
   CORS_ALLOWED_ORIGINS=https://your-random-name.netlify.app
   ```

   ⚠️ Où trouver les valeurs:
   - `ALLOWED_HOSTS` = le domaine que Railway va générer (visible dans settings Railway)
   - `VITE_API_URL` = idem
   - `CORS_ALLOWED_ORIGINS` = votre URL Netlify de l'étape 3A

3. DATABASE_URL = Railroad va l'injecter automatiquement depuis PostgreSQL ✅

### Déployer
1. Railway voit `Procfile` → déploie **automatiquement**
2. Attendre logs:
   ```
   🚀 Launching...
   ✅ App running at https://votre-app.up.railway.app
   ```

### Vous obtenez:
```
https://votre-app.up.railway.app
```

---

## 🔄 ÉTAPE FINALE: Lier frontend + backend

**Maintenant que vous avez les deux URLs:**
- Frontend: `https://your-random-name.netlify.app`
- Backend: `https://votre-app.up.railway.app`

### Mettre à jour Netlify
1. Retour dans **Netlify** → **Site settings**
2. **Build & deploy** → **Environment**
3. Ajouter variable:
   ```
   VITE_API_URL=https://votre-app.up.railway.app
   ```
4. **Redeploy site** (pour rebuild avec la bonne API URL)

---

## ✅ TESTER LES URLS

### Frontend (utilisateurs):
```
https://your-random-name.netlify.app
```
→ Vous voyez la page d'accueil React

### Admin Django:
```
https://votre-app.up.railway.app/admin/
```
→ Login avec: `admin` / `admin1234`

### API:
```
https://votre-app.up.railway.app/api/
```
→ Vous voyez les endpoints DRF

---

## 🎉 BRAVO!

Votre ERP est maintenant en ligne:
- **URL Publique**: https://your-random-name.netlify.app
- **Admin URL**: https://votre-app.up.railway.app/admin/
- **Coût/mois**: 0€ (gratuit Railway crédit + Netlify)

---

## ⚠️ AVANT DE PARTAGER

1. **Changer le mot de passe admin**:
   - Va à https://votre-app.up.railway.app/admin/
   - Login: admin / admin1234
   - Change password (⚠️ admin1234 en production = DANGEREUX)

2. **Vérifier CORS**: Si erreurs CORS:
   ```
   CORS_ALLOWED_ORIGINS=https://your-random-name.netlify.app
   ```
   dans Railway variables

3. **Vérifier SSL**: Les URLs doivent être `https://` (Railway + Netlify incluent SSL ✅)

---

## 📞 SI ÇA BLOQUE

### Erreur: "Procfile not found"
→ Vérifier que `Procfile` existe à la racine du repo GitHub

### Erreur: "DATABASE_URL not found"
→ PostgreSQL doit être **activé** dans Railway (voir étape 3B)

### Erreur: "Build failed"
→ Vérifier les logs Railway → généralement: missing env var ou syntax error

### Erreur: CORS bloqué
→ Mettre `CORS_ALLOWED_ORIGINS=` avec l'URL Netlify exacte

---

**Besoin d'aide? Relancez l'agent avec votre erreur spécifique! 🎯**
