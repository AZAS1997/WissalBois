# 🌍 Guide Complet : GitHub → Netlify + Render

## Architecture du déploiement

```
┌─────────────────┐
│   GitHub Repo   │ (wissal-bois-erp)
│  ├─ /frontend   │
│  ├─ backend     │
│  └─ config      │
└────────┬────────┘
		 │
	┌────┴─────────────────────────┐
	│                              │
	▼                              ▼
┌──────────────┐          ┌─────────────────┐
│ Netlify App  │          │  Render Backend │
│ (Frontend)   │◄────────►│  (Django API)   │
│ React + Vite │  API     │ + Celery Worker │
└──────────────┘ Calls    └─────────────────┘
   vôtre.netlify.app      votre-api.render.com
```

---

## 📝 ÉTAPE 1 : Créer un repo GitHub

### 1.1 Sur GitHub.com
1. Cliquez sur **"+"** → **"New repository"**
2. **Repository name** : `wissal-bois-erp`
3. **Description** : "ERP Wissal Bois - Production Ready"
4. **Public** ou **Private** (au votre choix)
5. ⚠️ **NE PAS** cocher "Initialize with README" (on l'a déjà)
6. Cliquez **"Create repository"**

### 1.2 Copier l'URL
Vous verrez soit :
- **HTTPS** : `https://github.com/VotreUsername/wissal-bois-erp.git`
- **SSH** : `git@github.com:VotreUsername/wissal-bois-erp.git`

---

## 🔧 ÉTAPE 2 : Configurer Git localement

### 2.1 Installer Git
- Windows: https://git-scm.com/download/win
- Ou via chocolatey: `choco install git`

### 2.2 Configurer Git global (une fois)
```bash
git config --global user.name "Votre Nom"
git config --global user.email "votre@email.com"
```

### 2.3 Dans votre dossier projet
```bash
cd C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main
```

### 2.4 Initialiser ou mettre à jour le remote
```bash
# Si Git n'est pas init
git init

# Ajouter GitHub
git remote add origin https://github.com/VotreUsername/wissal-bois-erp.git

# Ou changer si déjà existe
git remote set-url origin https://github.com/VotreUsername/wissal-bois-erp.git
```

### 2.5 Créer .env.local (NE PAS COMMITER)
```bash
# Copier .env.example (il est déjà sur le repo)
cp .env.example .env.local

# Éditer avec vos vraies valeurs
```

---

## 📤 ÉTAPE 3 : Push vers GitHub

```bash
# Ajouter tous les fichiers
git add .

# Vérifier le statut
git status

# Commiter
git commit -m "feat: Production ready - Ajouter configuration de déploiement

- Créer build.sh pour migrations et build frontend
- Ajouter Procfile pour Render (web, worker, beat)
- Configurer settings.py pour production (HSTS, WhiteNoise)
- Ajouter netlify.toml pour déploiement frontend
- Mettre à jour requirements.txt avec dj-database-url
- Créer .env.example avec toutes les variables requises"

# Pousser vers main branch
git branch -M main
git push -u origin main
```

### ✅ Vérifier sur GitHub
- Allez sur `https://github.com/VotreUsername/wissal-bois-erp`
- Vous devriez voir tous les fichiers

---

## 🚀 ÉTAPE 4 : Déployer le Frontend sur Netlify

### 4.1 S'inscrire sur Netlify
1. Allez sur https://app.netlify.com
2. Cliquez **"Sign up"**
3. Connectez-vous avec GitHub

### 4.2 Connecter votre repo
1. Une fois connecté, cliquez **"Add new site"**
2. Sélectionnez **"Import an existing project"**
3. Choisissez **GitHub** comme provider
4. Autorisez Netlify à accéder à GitHub
5. Sélectionnez **`wissal-bois-erp`**

### 4.3 Configurer le build
Netlify devrait auto-détecter `netlify.toml` :
- **Base directory** : `frontend`
- **Build command** : `npm run build` (auto)
- **Publish directory** : `dist` (auto)

Cliquez **"Deploy"** ✅

### 4.4 Configurer les variables d'environnement
1. Allez dans **Site settings** → **Environment**
2. Ajoutez :
   - `VITE_API_URL` = `https://votre-api.render.com`

---

## 🔌 ÉTAPE 5 : Déployer le Backend sur Render

### 5.1 S'inscrire sur Render
1. Allez sur https://render.com
2. Cliquez **"Get started"**
3. Connectez avec GitHub

### 5.2 Créer une Web Service
1. **Dashboard** → **"New +"** → **"Web Service"**
2. Sélectionnez votre repo `wissal-bois-erp`
3. Configurez :
   - **Name** : `wissal-bois-erp-api`
   - **Environment** : `Python 3`
   - **Build Command** : (laisser vide, Render utilisera `build.sh`)
   - **Start Command** : `gunicorn erp.wsgi`

### 5.3 Ajouter les variables d'environnement
Allez dans **Environment** et ajoutez :

```
DEBUG=False
SECRET_KEY=<générer une clé sécurisée>
ALLOWED_HOSTS=votre-api.render.com
DATABASE_URL=<Render fournira la DB>
REDIS_URL=<Redis service URL>
POSTGRES_DB=erp
POSTGRES_USER=erp_user
POSTGRES_PASSWORD=<mot de passe sécurisé>
```

### 5.4 Créer la base de données PostgreSQL
1. **Dashboard** → **"New +"** → **"PostgreSQL"**
2. **Name** : `wissal-bois-erp-db`
3. **Region** : Même région que votre app
4. Créez et copiez la `DATABASE_URL`

### 5.5 Créer le service Redis
1. **Dashboard** → **"New +"** → **"Redis"**
2. **Name** : `wissal-bois-erp-redis`
3. Copiez la `REDIS_URL`

### 5.6 Créer les Workers
1. Créer une nouvelle **Web Service** pour le worker Celery :
   - **Name** : `wissal-bois-erp-worker`
   - **Start Command** : `celery -A erp worker -l info`

2. Créer une autre pour le beat scheduler :
   - **Name** : `wissal-bois-erp-beat`
   - **Start Command** : `celery -A erp beat -l info`

---

## 🔗 ÉTAPE 6 : Configurer CORS

### Sur votre Django (settings.py)
Mettre à jour `CORS_ALLOWED_ORIGINS` :
```python
CORS_ALLOWED_ORIGINS = [
	"https://votre-nom.netlify.app",
	"https://votre-api.render.com",
]
```

Puis pusher :
```bash
git add erp/settings.py
git commit -m "Configure CORS avec les domaines de production"
git push
```

---

## ✅ Checklist Final

- [ ] GitHub repo créé et tous les fichiers pushés
- [ ] Netlify connecté au repo frontend
- [ ] Render PostgreSQL créée
- [ ] Render Redis créé
- [ ] Backend déployé sur Render
- [ ] Workers (Celery) déployés
- [ ] Variables d'environnement configurées partout
- [ ] Frontend accessible sur `https://votre-nom.netlify.app`
- [ ] API accessible sur `https://votre-api.render.com/api/`
- [ ] Tests les endpoints : `/api/`, `/admin/`, `/accounts/login/`

---

## 🆘 Dépannage courant

### Error: "Module not found"
→ Vérifier `requirements.txt` à jour + `git push`

### Error: "Database connection refused"
→ Vérifier `DATABASE_URL` et que PostgreSQL est en ligne

### Error: "Static files not found"
→ Render doit exécuter `python manage.py collectstatic`
→ C'est dans `build.sh` ✅

### Error: CORS blocked
→ Vérifier `CORS_ALLOWED_ORIGINS` dans settings.py
→ Vérifier que le domaine Netlify y est

---

## 📚 Ressources utiles
- Render docs: https://docs.render.com/
- Netlify docs: https://docs.netlify.com/
- Django deployment: https://docs.djangoproject.com/en/6.0/howto/deployment/

