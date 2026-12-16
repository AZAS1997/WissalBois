# 🆓 Backend GRATUIT - Options comparées

## Options gratuites pour Django

| Service | Gratuit | Limitations | État |
|---------|---------|-------------|------|
| **Railway** | ✅ $5/mois crédit | Bon pour démarrer | ⭐ Recommandé |
| **Fly.io** | ✅ Gratuit | 3 apps shared CPU | ⭐ Bon choix |
| **PythonAnywhere** | ✅ Gratuit | CPU limité | ✅ Fonctionne |
| **Heroku** | ⚠️ Payant | Dynos payants | ❌ Pas gratuit |
| **Google Cloud** | ✅ $300 crédit | 12 mois gratuit | ✅ Fonctionne |
| **AWS** | ✅ Tier gratuit | 12 mois limité | ✅ Fonctionne |

---

## 🚀 Option 1 : Railway.app (RECOMMANDÉ - Meilleur rapport)

### Avantages
- ✅ 5$ de crédit/mois (gratuit pour ~500 heures de serveur)
- ✅ Déploiement depuis GitHub ultra-simple
- ✅ PostgreSQL gratuit inclus
- ✅ Parfait pour MVP/démarrage
- ✅ UI moderne et intuitive

### Coûts réels
```
Backend Django    : $0-5 (crédit gratuit suffit)
PostgreSQL        : Inclus dans crédit
Redis (Celery)    : $5/mois environ
━━━━━━━━━━━━━━━━━━━━━━━
TOTAL            : $0-10/mois au démarrage
```

### Setup (15 minutes)
1. Créer compte : https://railway.app
2. Connecter GitHub
3. Importer repo `wissal-bois-erp`
4. Ajouter variables env
5. Deploy automatique ✅

---

## 🆓 Option 2 : Fly.io (Alternative - Vraiment gratuit)

### Avantages
- ✅ Gratuit = vraiment GRATUIT
- ✅ 3 apps gratuites
- ✅ Déploiement simple
- ✅ PostgreSQL Postgres free tier
- ✅ Global CDN inclus

### Limitations
- ⚠️ CPU partagé (lent)
- ⚠️ RAM limitée (256MB)
- ⚠️ Pas de Redis gratuit

### Setup (20 minutes)
1. Installer Fly CLI : https://fly.io/docs/getting-started/
2. Créer compte
3. Login : `fly auth login`
4. Deploy : `fly launch`
5. Configurer BD

---

## 💡 Option 3 : PythonAnywhere (Le plus simple)

### Avantages
- ✅ 100% gratuit
- ✅ Web-based editor
- ✅ Pas de CLI nécessaire
- ✅ Support Django natif

### Limitations
- ⚠️ CPU très limité
- ⚠️ Lent pour gros volumes
- ⚠️ Pas idéal production

### URL gratuites
- `votreaccount.pythonanywhere.com`

---

## ✅ CONFIGURATION RAILWAY (Recommandé)

### Étape 1 : Créer compte Railway
```
https://railway.app
Sign up → GitHub auth
```

### Étape 2 : Créer nouveau projet
```
New Project → Import from GitHub
→ Sélectionner wissal-bois-erp
→ Railway détecte Procfile
```

### Étape 3 : Ajouter services

#### A. PostgreSQL Database
```
+ Add Service → PostgreSQL
Wait for creation (2-3 min)
```

#### B. Variables d'environnement
```
Settings → Variables
Ajouter :

DEBUG=False
SECRET_KEY=<générée>
ALLOWED_HOSTS=votre-app.up.railway.app
DATABASE_URL=<Auto-provided by Railway>
REDIS_URL=redis://localhost:6379/0
```

#### C. Deploy automatique
```
Railway voit Procfile automatiquement
Configure :
- Build Command: bash build.sh
- Start Command: gunicorn erp.wsgi

Click Deploy ✅
```

### Étape 4 : URL du backend
```
https://votre-app.up.railway.app
```

---

## ⚠️ Limitations du gratuit à connaître

### Railway (Crédit $5/mois)
```
Calcul:
- Django server : ~$0.30/hour (gratuit avec crédit)
- PostgreSQL    : Inclus
- Redis         : Pas inclus (payant)

5$ suffit pour :
- 16 heures/jour serveur actif
- 100k requêtes/jour environ
- Petit-moyen volume
```

### Fly.io (Gratuit)
```
- CPU partagé (lent)
- RAM 256MB seulement
- Pas Redis (utiliser Django cache)
- Bon pour MVP/test
```

### Celery/Redis sans serveur

Si Redis payant, options :
1. **Netlify Functions** + **Supabase** (gratuit)
2. **Upstash** (gratuit Redis serverless)
3. **Scheduler externe** (cronjob)

---

## 🔧 Modifier Procfile pour FREE

### Option A : Retirer Redis (Fly.io)
```procfile
release: bash build.sh
web: gunicorn erp.wsgi
# Pas de worker/beat (trop lourd)
```

### Option B : Celery sans Redis (Railway)
Utiliser file-based broker :
```python
# settings.py
CELERY_BROKER_URL = 'sqla+sqlite:///celery.db'
CELERY_RESULT_BACKEND = 'db+sqlite:///celery_results.db'
```

### Option C : Désactiver Celery (Plus simple)
```python
# settings.py
CELERY_ALWAYS_EAGER = True  # Mode synchrone
```

---

## 📊 Comparaison AVANT vs APRÈS

### Avant (Payant)
```
Frontend (Netlify) : 0€
Backend (Render)   : 7€
Database           : 15€
Redis              : 5€
─────────────────────────
TOTAL             : 27€/mois
```

### Après (Gratuit)
```
Frontend (Netlify) : 0€
Backend (Railway)  : 0-5€ (crédit gratuit)
Database           : 0€ (inclus)
Redis              : Upstash 0€
─────────────────────────
TOTAL             : 0€/mois! 🎉
```

---

## 🚀 RECOMMANDATION FINALE

### Pour démarrer IMMÉDIATEMENT (Gratuit):
**Railway.app**
- Setup : 15 min
- Coût : 0€ (crédit suffit)
- Performance : Excellent
- Support : Excellent
- Scaling : Facile si croissance

### Pour VRAIMENT gratuit (sans limite):
**Fly.io**
- Setup : 20 min
- Coût : 0€
- Performance : Limitée mais OK pour MVP
- Support : Bon
- Scaling : Possible payant

### Pour équipe non-technique:
**PythonAnywhere**
- Setup : 10 min
- Coût : 0€
- Performance : Lent
- Support : Moyen
- Scaling : Difficile

---

## 📝 Configuration à modifier

### 1. Procfile (pour gratuit sans Redis)
```procfile
release: bash build.sh
web: gunicorn erp.wsgi
# Pas de worker/beat si pas Redis
```

### 2. settings.py (désactiver Celery)
```python
# Si pas Redis en production
if DEBUG or not os.getenv('REDIS_URL'):
	CELERY_ALWAYS_EAGER = True  # Mode synchrone
```

### 3. requirements.txt (optionnel)
```
# Garder tous les packages
# Celery fonctionne même sans Redis
```

---

## ✅ Mon recommandation personnelle

### Pour votre cas (Wissal Bois ERP):

**Utilisez Railway.app** ✅
- Gratuit au démarrage ($5 crédit = gratuit)
- PostgreSQL inclus
- Déploiement super simple
- Si croissance → payer facilement
- Meilleur pour production

**Étapes:**
1. Garder la configuration actuelle
2. Créer compte Railway
3. Connecter GitHub
4. Ajouter PostgreSQL
5. Deploy = DONE ✅

**Coûts réels:**
- Mois 1-3 : 0€ (crédit Railway)
- Après : ~$5-15/mois selon usage

---

## 🎯 Prochaines commandes

Si vous choisissez Railway :

1. Créer compte : https://railway.app
2. Importer repo GitHub
3. Ajouter PostgreSQL service
4. Configurer env vars
5. Deploy automatique
6. URL backend = `https://votre-projet.up.railway.app`

Si vous choisissez Fly.io :

1. Install CLI : `brew install flyctl`
2. Login : `fly auth login`
3. Init : `fly launch`
4. Deploy : `fly deploy`
5. URL backend = `https://votre-projet.fly.dev`

---

## 💬 Questions courantes

**Q: Et après, si ça croît?**
A: Easy migration. Railway/Fly scaling automatique.

**Q: Mes données sont en sécurité?**
A: OUI. PostgreSQL chez Railway = sécurisé + backups auto.

**Q: Et les Celery tasks?**
A: Sans Redis = synchrone. OK pour commencer.

**Q: Combien de temps libre?**
A: Railway crédit suffit 16h/jour. Fly.io = illimité mais lent.

---

**Besoin d'aide?** Créez la config pour Railway/Fly.io
