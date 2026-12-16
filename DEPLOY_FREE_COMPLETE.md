# 🆓 GUIDE DÉPLOIEMENT GRATUIT + Netlify

## Architecture finale GRATUIT

```
GitHub
  │
  ├─ Frontend (React)
  │     │
  │     └─ Netlify 🌐
  │         └─ https://votre-app.netlify.app (GRATUIT)
  │
  └─ Backend (Django)
		│
		├─ Railway 🚀
		│   └─ https://votre-projet.up.railway.app (GRATUIT!)
		│
		└─ PostgreSQL (Railway)
			└─ Inclus GRATUIT
```

---

## 💰 Coûts TOTALEMENT GRATUIT

```
Frontend (Netlify)  : 0€/mois
Backend (Railway)   : 0€/mois (crédit $5 suffit)
Database (Railway)  : 0€/mois (inclus)
─────────────────────────────
TOTAL              : 0€/mois! 🎉
```

---

## 📤 Phase 1 : GitHub Push (30 min)

Suivre : [PUSH_5MIN.md](./PUSH_5MIN.md) ou [GITHUB_PUSH_GUIDE.md](./GITHUB_PUSH_GUIDE.md)

```
git push → GitHub
Confirmation : Tous les fichiers visibles sur GitHub ✅
```

---

## 🚀 Phase 2 : Deploy Frontend Netlify (1 hour)

### 2.1 Créer compte Netlify
```
https://app.netlify.com
→ Sign up with GitHub
→ Connect repo wissal-bois-erp
```

### 2.2 Configure build Netlify
```
Netlify détecte netlify.toml :
→ Base directory: frontend
→ Build command: npm run build
→ Publish directory: dist
```

### 2.3 Ajouter variables
```
Build environment:
VITE_API_URL = https://votre-railway.up.railway.app
```

### 2.4 Deploy
```
Click Deploy
Wait 2-3 minutes
✅ https://votre-app.netlify.app live!
```

---

## ⚙️ Phase 3 : Deploy Backend Railway (2 hours)

### 3.1 Créer compte Railway
```
https://railway.app
→ Sign up with GitHub
→ Connect repo
```

### 3.2 Create new project
```
New Project → Import from GitHub
→ Select wissal-bois-erp
→ Railway détecte Procfile ✅
```

### 3.3 Ajouter PostgreSQL
```
+ Add Service
→ PostgreSQL
→ Railway crée la database
→ DATABASE_URL auto-configured ✅
```

### 3.4 Configurer secrets
```
Variables (Settings):

DEBUG = False
SECRET_KEY = <générer avec: python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())">
ALLOWED_HOSTS = votre-railway.up.railway.app
DATABASE_URL = (auto-generated)
POSTGRES_DB = railway
POSTGRES_USER = postgres
POSTGRES_PASSWORD = (railway auto-generate)
POSTGRES_HOST = (railway auto-generate)
POSTGRES_PORT = 5432

# Frontend API URL config
CORS_ALLOWED_ORIGINS = https://votre-app.netlify.app,https://votre-railway.up.railway.app

# Optional si vous voulez Celery + Redis
REDIS_URL = redis://localhost:6379/0
```

### 3.5 Deploy
```
Click Deploy
Railway voit :
- Procfile ✅
- requirements.txt ✅
- build.sh ✅
→ Migrations auto ✅
→ Statics auto ✅

Attendre 10-15 min
✅ Backend live!
```

---

## ✅ Phase 4 : Tests (1 hour)

### 4.1 Tester Frontend
```
https://votre-app.netlify.app
→ Page charge ✅
→ Logo et design visibles
→ Responsive design fonctionne
```

### 4.2 Tester API
```
https://votre-railway.up.railway.app/admin/
→ Django admin charge ✅

https://votre-railway.up.railway.app/api/
→ API endpoint réponds
```

### 4.3 Tester CORS
```
Depuis le frontend, essayer une requête API:
→ Pas d'erreur CORS
→ Données réçues ✅
```

### 4.4 Tester Auth
```
Créer les comptes demo:
- admin / admin1234
- comptable / compta1234
- assistante / assist1234

Se connecter via frontend
→ JWT token généré
→ Peut accéder modules
```

---

## 🔒 Phase 5 : Sécurité & Finalisations (30 min)

### 5.1 Vérifier HTTPS
```
Frontend : https://votre-app.netlify.app ✅
Backend  : https://votre-railway.up.railway.app ✅
```

### 5.2 Vérifier SECRET_KEY
```
Générer une VRAIE clé cryptographique:
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"

Mettre dans Railway variables
```

### 5.3 Vérifier logs
```
Railway Dashboard → Logs
→ Pas d'erreurs 500
→ Migrations OK
→ Statics OK
```

### 5.4 Backups
```
Railway fait backups auto
Rien à faire! ✅
```

---

## 📊 Timeline final

| Phase | Durée | Cumulatif |
|-------|-------|-----------|
| GitHub push | 30 min | 30 min |
| Netlify deploy | 1 hour | 1h30 |
| Railway deploy | 2 hours | 3h30 |
| Tests | 1 hour | 4h30 |
| Security | 30 min | 5h |
| **TOTAL** | | **~5h** |

---

## 🎉 Votre ERP en ligne!

```
Frontend : https://votre-app.netlify.app
Backend  : https://votre-railway.up.railway.app
Database : PostgreSQL on Railway
Cost     : 0€/mois!!!
```

**À partager avec les utilisateurs:**
```
https://votre-app.netlify.app
user: admin / admin1234
```

---

## 📞 Dépannage

### Error: Database connection refused
→ Vérifier DATABASE_URL dans Railway variables
→ Vérifier that PostgreSQL service is running

### Error: Static files 404
→ Railway exécute `build.sh` automatiquement
→ `collectstatic` inclus dans build.sh ✅

### Error: Import error
→ Vérifier requirements.txt
→ Commit et push
→ Railway redeploy automatique

### Error: CORS blocked
→ Vérifier CORS_ALLOWED_ORIGINS dans settings.py
→ Vérifier que domaine Netlify y est

---

## 🚀 Prochaines étapes (après launch)

- [ ] Inviter utilisateurs
- [ ] Monitoring logs (Railway dashboard)
- [ ] Faire des backups
- [ ] Configurer email (optionnel)
- [ ] Analytics (optionnel)
- [ ] Custom domain (optionnel)

---

## ✅ Checklist LAUNCH

- [ ] Frontend accessible
- [ ] Admin Django répond
- [ ] Se connecter works
- [ ] Pas d'erreurs CORS
- [ ] Logs verts (no errors)
- [ ] DATABASE connected ✅
- [ ] HTTPS actif ✅
- [ ] Prêt à utiliser! 🎉

---

**Coût total:** 0€/mois 🎉
**Performance:** Géniale pour démarrage ✅
**Scalabilité:** Railway scale automatiquement ✅
**Support:** Excellent ✅

Votre ERP Wissal Bois est LIVE! 🚀🎊
