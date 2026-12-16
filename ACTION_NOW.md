# ACTIONNER LE DEPLOIEMENT - ÉTAPES CONCRÈTES

## AVANT DE COMMENCER

✅ Vous avez:
- Code Django + React prêt localement
- build.sh, Procfile, requirements.txt configurés
- netlify.toml + vite.config.ts prêts
- .gitignore OK (exclut .env, node_modules, .vs/, dist/)

❌ Vous n'avez PAS:
- Git CLI installé
- Repo GitHub public
- Comptes Netlify/Railway

---

## CE QU'ON VA FAIRE MAINTENANT

```
ÉTAPE 1 (5 min)   → Créer repo GitHub vide
ÉTAPE 2 (10 min)  → Uploader code sur GitHub
ÉTAPE 3 (15 min)  → Déployer frontend Netlify
ÉTAPE 4 (20 min)  → Déployer backend Railway
ÉTAPE 5 (5 min)   → Lier frontend + backend
──────────────────────────────────────────
TOTAL: 1 heure ⏱️
```

---

## 🔴 ÉTAPE 1: CRÉER REPO GITHUB VIDE

**ACTION**: Ouvrez ce lien dans une NOUVELLE fenêtre:
```
https://github.com/new
```

**COMMENT FAIRE**:
1. Connectez-vous avec votre compte GitHub (créer si besoin)
2. **Repository name** → tapez: `wissal-bois-erp`
3. **Description** → tapez: `ERP App - Django + React - Free hosting`
4. Sélectionnez: **Public** (cochez)
5. NE COCHEZ RIEN d'autre (pas "Add README", pas ".gitignore", etc.)
6. Cliquez: **Create repository**

**RÉSULTAT**:
- GitHub vous montre une page vide
- URL: `https://github.com/YOUR_USERNAME/wissal-bois-erp`
- Gardez cet onglet ouvert pour l'étape 2!

✅ **STEP 1 DONE**

---

## 🟠 ÉTAPE 2: UPLOADER CODE SUR GITHUB

**ACTION**: Dans la page GitHub vide (de l'étape 1), cliquez:
```
"Add file" → "Upload files"
```

**QUOI UPLOADER** (depuis votre ordi):

Traînez-glissez TOUS ces dossiers/fichiers:
```
✅ erp/                (dossier entier)
✅ accounts/           (dossier entier - si existe)
✅ dashboard/          (dossier entier - si existe)
✅ inventory/          (dossier entier - si existe)
✅ sales/              (dossier entier - si existe)
✅ purchases/          (dossier entier - si existe)
✅ production/         (dossier entier - si existe)
✅ accounting/         (dossier entier - si existe)
✅ hr/                 (dossier entier - si existe)
✅ partners/           (dossier entier - si existe)
✅ frontend/           (dossier entier - IMPORTANT!)
✅ manage.py           (fichier)
✅ Procfile            (fichier - CRITIQUE pour Railway!)
✅ build.sh            (fichier - CRITIQUE pour Railway!)
✅ requirements.txt    (fichier - CRITIQUE!)
✅ runtime.txt         (fichier - Python version)
✅ netlify.toml        (fichier - Config Netlify)
✅ .env.example        (fichier - Template secrets)
✅ .gitignore          (fichier - Important!)
✅ README.md           (fichier)

❌ NE PAS UPLOADER:
❌ .env                (secrets!)
❌ .vs/                (IDE temp)
❌ venv/ ou env/       (virtualenv)
❌ frontend/node_modules/  (Netlify rebuilds)
❌ frontend/dist/      (Netlify rebuilds)
❌ *.db, *.sqlite3     (bases locales)
❌ __pycache__/        (Python compiled)
```

**COMMENT FAIRE** (Drag-drop):
1. Ouvrez l'explorateur fichiers → votre projet
2. Sélectionnez TOUS les dossiers/fichiers ci-dessus
3. Traînez vers la page GitHub (zone uploadée)
4. Attendre que tout s'affiche en vert

**COMMIT MESSAGE**:
```
Initial commit: Wissal Bois ERP - Production Ready
```

**BOUTON**:
Cliquez: **Commit changes**

**RÉSULTAT**:
- Page GitHub affiche tous vos fichiers
- Vous voyez: erp/, frontend/, Procfile, build.sh, etc.
- Repo créé avec tout le code source

✅ **STEP 2 DONE**

---

## 🟡 ÉTAPE 3: DÉPLOYER FRONTEND NETLIFY

**ACTION**: Ouvrez ce lien:
```
https://app.netlify.com
```

**ÉTAPE 3.1 - Créer compte Netlify**:
1. Cliquez: **Sign up**
2. Choisissez: **Sign up with GitHub**
3. Autorisez Netlify à accéder GitHub

**ÉTAPE 3.2 - Connecter repo**:
1. Dans Netlify: **Add new site** → **Import an existing project**
2. Authorization popup → cliquez **Authorize Netlify**
3. Sélectionnez: **wissal-bois-erp** dans la liste

**ÉTAPE 3.3 - Configurer build**:
```
Owner/repo: YOUR_USERNAME / wissal-bois-erp
Branch to deploy: main
Build command: cd frontend && npm run build
Publish directory: frontend/dist
```

4. Cliquez: **Deploy site**

**ATTENDRE** (~5-10 min) ⏳:
- Netlify affiche les logs de build
- Cherchez: "Deployment complete" ou "Site is live"

**RÉSULTAT**:
- Netlify génère une URL type: `https://amazing-site-123456.netlify.app`
- Votre frontend React est EN LIGNE!
- Notez cette URL pour l'étape 4

✅ **STEP 3 DONE**

---

## 🔵 ÉTAPE 4: DÉPLOYER BACKEND RAILWAY

**ACTION**: Ouvrez ce lien:
```
https://railway.app
```

**ÉTAPE 4.1 - Créer compte Railway**:
1. Cliquez: **GitHub login** ou **Sign up**
2. Autorisez Railway à accéder GitHub

**ÉTAPE 4.2 - Créer projet**:
1. **New Project** → **Deploy from GitHub repo**
2. Sélectionnez: **wissal-bois-erp**
3. Railway affiche: "Detected Django app" + Procfile ✅

**ÉTAPE 4.3 - Ajouter PostgreSQL**:
1. En haut à droite: **+ Add**
2. Sélectionnez: **PostgreSQL**
3. Attendre ~3 min (création base de données)

**ÉTAPE 4.4 - Configurer variables d'env**:
1. Cliquez sur: **Your Project** (ou le nom du projet)
2. **Variables** → **Add Variable**
3. Remplissez TOUS ces champs:

```
DEBUG = False
SECRET_KEY = your-very-long-random-string-here-min-50-chars
ALLOWED_HOSTS = your-app-name.up.railway.app
VITE_API_URL = https://your-app-name.up.railway.app
CORS_ALLOWED_ORIGINS = https://amazing-site-123456.netlify.app
```

**IMPORTANT - Où trouver les valeurs**:
- `your-app-name.up.railway.app` → Railway vous le montre dans Settings
- `amazing-site-123456.netlify.app` → c'est l'URL Netlify de l'étape 3
- `SECRET_KEY` → générez un truc random, par ex: `import secrets; secrets.token_urlsafe(50)`

**ÉTAPE 4.5 - Déployer**:
1. Railway lit automatiquement le `Procfile`
2. Cliquez: **Deploy** (ou Railway déploie automatiquement)
3. Attendre logs: "🚀 Launching app" + "✅ App is live"

**RÉSULTAT**:
- Railway génère une URL: `https://your-app-name.up.railway.app`
- Django backend en ligne + PostgreSQL connectée!
- Admin accessible: `https://your-app-name.up.railway.app/admin/`

✅ **STEP 4 DONE**

---

## 🟢 ÉTAPE 5: LIER FRONTEND + BACKEND

**ACTION**: Retour sur Netlify (l'onglet de l'étape 3)

**ÉTAPE 5.1 - Ajouter VITE_API_URL**:
1. Dans Netlify: **Site settings** → **Build & deploy**
2. Section **Environment**: **Edit variables**
3. Ajouter:
```
Key: VITE_API_URL
Value: https://your-app-name.up.railway.app
```

4. Cliquez: **Save**

**ÉTAPE 5.2 - Redéployer**:
1. **Deploys** → **Trigger deploy** → **Deploy site**
2. Attendre (~5 min) rebuild avec la bonne API URL

**RÉSULTAT**:
- Frontend React parle maintenant au backend Django ✅
- CORS authorisé ✅
- API calls fonctionnent ✅

✅ **STEP 5 DONE**

---

## 🎉 BRAVO! VOUS AVEZ UNE URL PUBLIQUE!

**VOTRE SITE EST EN LIGNE**:

| Composant | URL |
|-----------|-----|
| **Frontend** | https://amazing-site-123456.netlify.app |
| **Admin Django** | https://your-app-name.up.railway.app/admin/ |
| **API REST** | https://your-app-name.up.railway.app/api/ |

**ACCÈS ADMIN** (défaut temporaire):
```
Username: admin
Password: admin1234
```

⚠️ **CHANGEZ IMMÉDIATEMENT CE MOT DE PASSE** (voir section suivante)

---

## ⚠️ AVANT DE PARTAGER VOTRE APP

**ACTION 1**: Changer le mot de passe admin
1. Va à: `https://your-app-name.up.railway.app/admin/`
2. Login: admin / admin1234
3. En haut à droite: **Change password**
4. Remplissez: nouveau mot de passe sécurisé
5. Cliquez: **Change password**

**ACTION 2**: Tester le site
1. Ouvrez frontend: `https://amazing-site-123456.netlify.app`
2. Essayez une action (login, créer, etc.)
3. Vérifiez qu'il n'y a pas d'erreurs CORS

**ACTION 3**: Vérifier la BD
1. Admin: `https://your-app-name.up.railway.app/admin/`
2. Voyez-vous les données? Tables OK?
3. Si OUI → tout fonctionne!

**ACTION 4**: Partager l'URL
```
Envoyez:
"Mon ERP est en ligne: https://amazing-site-123456.netlify.app"
```

✅ **DONE!**

---

## 🆘 SI QUELQUE CHOSE BLOQUE

### Erreur: "Procfile not found"
→ Vérifiez que `Procfile` est uploadé à la racine du repo GitHub
→ Railway doit le voir

### Erreur: "DATABASE_URL not found"
→ Vérifiez que PostgreSQL est bien ajouté dans Railway
→ Check "Services" → devrait avoir "PostgreSQL"

### Erreur: "Build failed"
→ Lisez les logs Netlify/Railway
→ Cherchez le message d'erreur complet
→ Généralement: missing env var ou syntax error

### Erreur CORS bloquée:
→ Frontend parle au backend?
→ Check Netlify: VITE_API_URL est correct?
→ Check Railway: CORS_ALLOWED_ORIGINS = URL Netlify exacte?

### Admin login échoue:
→ build.sh crée admin/admin1234 par défaut
→ Si migrations pas exécutées: Railway logs?

---

## 📞 BESOIN D'AIDE?

Si vous bloquez:
1. Notez le message d'erreur exact
2. Regardez les logs (Netlify/Railway affichent les details)
3. Revenant l'agent avec l'erreur spécifique
4. Je vous aide à la corriger en temps réel

---

## 📊 COÛTS FINAUX

```
Frontend (Netlify)    : 0€
Backend (Railway)     : 0€ (crédit $5/mois)
Database (Railway)    : Inclus dans crédit
SSL / HTTPS           : Autoconfigué
Backups               : Automatiques
─────────────────────────────────
TOTAL / MONTH         : 🎉 0€
```

Meilleur deal pour démarrer! 🚀

---

**C'est EXACT! Vous êtes prêt. Commencez l'ÉTAPE 1 maintenant!** 💪
