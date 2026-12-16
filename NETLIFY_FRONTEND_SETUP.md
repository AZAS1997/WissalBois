# 🌐 NETLIFY SETUP - FRONTEND REACT WISSALBOIS

## ✅ PRÉREQUIS

```
✓ Repo GitHub WissalBois rempli
✓ Code frontend dans frontend/
✓ Backend PythonAnywhere en ligne (URL: https://USERNAME.pythonanywhere.com)
```

---

## 📋 ÉTAPES (10 MIN)

### ÉTAPE 1: Créer compte Netlify

```
1. Allez à: https://www.netlify.com
2. Click: "Sign up"
3. Choisir "GitHub"
4. Autoriser Netlify à accéder à vos repos
```

---

### ÉTAPE 2: Lier le repo GitHub

```
1. Click: "Add new site"
2. Sélectionner: "Import an existing project"
3. Choisir: "GitHub"
4. Chercher et sélectionner: "WissalBois"
```

---

### ÉTAPE 3: Configurer Build

```
Cherchez ces champs et remplissez:
```

**Base directory**: `frontend`

**Build command**: `npm run build`

**Publish directory**: `dist`

```
Example:
  Base:    frontend
  Build:   npm run build
  Publish: dist
```

---

### ÉTAPE 4: Environment Variables

```
1. Avant de cliquer "Deploy", click "Show advanced"
2. Click "New variable"
3. Remplir:
   Name:  VITE_API_URL
   Value: https://USERNAME.pythonanywhere.com

   (Remplacer USERNAME par votre nom PythonAnywhere!)
```

**Important**: 
- `VITE_API_URL` = URL complète du backend PythonAnywhere
- Exemple: `https://azas1997.pythonanywhere.com`

---

### ÉTAPE 5: Deploy

```
1. Click: "Deploy site"
2. ATTENDRE ~3-5 minutes
3. Netlify génère une URL automatique
```

**L'URL aura format**:
```
https://your-site-12345.netlify.app
```

---

## ✅ VÉRIFICATIONS

### Check 1: Build successful

```
Netlify Dashboard → Deploys

Devrait afficher:
✓ Production deploy ready
✓ All checks passed
```

### Check 2: Frontend accessible

```
Allez à: https://your-site.netlify.app

Devrait voir:
✓ Interface React se charge
✓ Pas d'erreurs blanches
✓ Pas de console errors
```

### Check 3: API connectée

```
1. Ouvrir Console (F12)
2. Allez à Login
3. Vérifier que les requêtes vont à:
   https://USERNAME.pythonanywhere.com/api/

Logs doivent afficher:
✓ Requêtes vers bon backend
✓ Pas de CORS errors
```

---

## 🔧 CUSTOM DOMAIN (OPTIONNEL)

Si vous avez un domaine (wissalbois.ma, etc):

```
1. Netlify → Domain settings
2. Click "Add domain"
3. Suivre les instructions DNS
4. HTTPS automatique via Let's Encrypt
```

---

## 📡 COMMUNICATION FRONTEND ↔ BACKEND

```
Frontend (Netlify):
  https://your-site.netlify.app
		↓
  Fait requêtes vers:
		↓
Backend (PythonAnywhere):
  https://USERNAME.pythonanywhere.com/api/
```

**Configuration**: Variable `VITE_API_URL` dans Netlify

---

## ⚠️ POINTS D'ATTENTION

### CORS Error?

Si vous avez erreur `CORS origin not allowed`:

```
1. Backend (PythonAnywhere):
   settings.py contient:
   - CORS_ALLOWED_ORIGINS
   - CSRF_TRUSTED_ORIGINS

2. Ajouter URL Netlify:
   CORS_ALLOWED_ORIGINS = [
	   'https://your-site.netlify.app',
	   'https://USERNAME.pythonanywhere.com',
   ]
```

### Build échoue?

```
Causes courantes:
❌ npm install error → Dépendances manquantes
❌ Vite config error → Vérifier vite.config.ts
❌ Port mauvais → Vérifier VITE_API_URL

Vérification:
1. Testez localement: npm run build
2. Vérifiez les logs Netlify
3. Modifiez et re-deploy
```

### Frontend ne charge pas le backend?

```
1. Vérifier VITE_API_URL en variables Netlify
2. Vérifier l'URL écrite correctement (pas de typo)
3. Vérifier que PythonAnywhere est en ligne
4. Vérifier CORS/CSRF settings
```

---

## 🔄 REDEPLOY

Si vous modifiez le code:

```
Automatique via GitHub:
1. Modifiez code frontend
2. Push sur GitHub
3. Netlify détecte et redeploy automatiquement

Manual redeploy:
1. Netlify Dashboard
2. Deploys
3. Click bouton "Trigger deploy"
```

---

## 📊 MONITORING

Netlify fournit:

```
✓ Build logs (Deploys → Build logs)
✓ Logs de production (Logs → Runtime logs)
✓ Performance analytics
✓ Error tracking
✓ Uptime monitoring
```

---

## ✨ RÉSULTAT FINAL

Une fois complété:

```
✓ Frontend accessible via Netlify
✓ Connecté au backend PythonAnywhere
✓ API requêtes fonctionnent
✓ Login/Authentication possible
✓ Modules ERP opérationnels
```

---

## 🎯 CHECKLIST NETLIFY

```
□ Compte Netlify créé
□ Repo GitHub connecté
□ Base directory: frontend
□ Build command: npm run build
□ Publish directory: dist
□ VITE_API_URL configuré
□ Deploy lancé
□ Build réussi (vert checkmark)
□ URL Netlify accessible
□ Frontend charge correctement
□ API requêtes vers bon backend
□ Pas de CORS errors
□ Login fonctionne
```

---

## 🔐 APRÈS NETLIFY

Une fois Netlify en ligne:

```
1. Mettre à jour CORS settings sur backend
2. Tester login et modules complets
3. Faire des backups
4. Configurer domaine custom (optionnel)
5. Mettre en place monitoring
```

---

## 📌 URLS FINALES

```
Frontend:               https://your-site.netlify.app
Backend API:           https://USERNAME.pythonanywhere.com
Backend Admin:         https://USERNAME.pythonanywhere.com/admin
API Endpoints:         https://USERNAME.pythonanywhere.com/api/
```

---

## 💬 EN CAS DE PROBLÈME

| Problème | Solution |
|----------|----------|
| **Build failed** | Vérifiez npm run build local |
| **CORS error** | Modifiez CORS_ALLOWED_ORIGINS settings.py |
| **API 404** | Vérifiez VITE_API_URL exacte |
| **Blanc blanc** | Vérifiez backend en ligne |
| **Login ne marche pas** | Vérifiez authentification API |

---

## 🚀 C'EST PARTI!

**Prêt?** Allez faire l'étape 2: `PYTHONANYWHERE_DEPLOY_COMPLET.md` d'abord,
puis **revenez ici** pour Netlify!

**Allez-y!** 🎯
