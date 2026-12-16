# ⚡ Quick Deploy Checklist

Suivez cette checklist dans l'ordre pour déployer votre ERP en production.

---

## ✅ Phase 1⃣ : Local (Déjà fait ✓)

- [x] Créer `requirements.txt` avec dépendances production
- [x] Créer `build.sh` pour migrations & build frontend
- [x] Créer `Procfile` pour Render
- [x] Créer `runtime.txt` (Python 3.12.7)
- [x] Mettre à jour `erp/settings.py` pour production
- [x] Configurer `frontend/vite.config.ts`
- [x] Créer `netlify.toml` pour Netlify
- [x] Créer `.env.example`
- [x] Tester le build frontend (`npm run build`)
- [x] Créer guides de déploiement

**Status** : ✅ Prêt à pousser sur GitHub

---

## 📤 Phase 2⃣ : GitHub (30 min)

### Prerequisites
- [ ] Git installé (https://git-scm.com/downloads)
- [ ] Compte GitHub créé (https://github.com)
- [ ] Nouveau repo GitHub créé (`wissal-bois-erp`)

### Steps
- [ ] Ouvrir PowerShell dans le dossier du projet
- [ ] Exécuter : `git config --global user.name "Votre Nom"`
- [ ] Exécuter : `git config --global user.email "votre@email.com"`
- [ ] Exécuter : `git init`
- [ ] Exécuter : `git remote add origin https://github.com/USERNAME/wissal-bois-erp.git`
- [ ] Exécuter : `git add -A`
- [ ] Exécuter : `git commit -m "feat: Production ready..."`
- [ ] Exécuter : `git branch -M main`
- [ ] Exécuter : `git push -u origin main`

**Ressource** : Voir [GITHUB_PUSH_GUIDE.md](./GITHUB_PUSH_GUIDE.md)

**Status** : ⏳ En attente

---

## 🗄️ Phase 3⃣ : Infrastructure Render (1-2 heures)

### Account Setup
- [ ] Créer compte Render (https://render.com)
- [ ] Connecter avec GitHub
- [ ] Autoriser Render à accéder à vos repos

### Database
- [ ] Créer PostgreSQL service sur Render
  - [ ] Name: `wissal-bois-erp-db`
  - [ ] Version: 14+
  - [ ] Plan: Standard (~$15/mois)
  - [ ] Region: Même que votre app
- [ ] Copier la `DATABASE_URL`

### Cache
- [ ] Créer Redis service sur Render
  - [ ] Name: `wissal-bois-erp-redis`
  - [ ] Plan: $5/mois
  - [ ] Region: Même que votre app
- [ ] Copier la `REDIS_URL`

### Backend Web Service
- [ ] Créer Web Service
  - [ ] Name: `wissal-bois-erp-api`
  - [ ] Environment: Python 3
  - [ ] Build Command: (laisser vide)
  - [ ] Start Command: `gunicorn erp.wsgi`
- [ ] Ajouter variables d'environnement :
  - [ ] `DEBUG=False`
  - [ ] `SECRET_KEY=<générer une clé>` (voir générateur ci-bas)
  - [ ] `ALLOWED_HOSTS=votre-api.render.com`
  - [ ] `DATABASE_URL=<copier depuis DB>`
  - [ ] `REDIS_URL=<copier depuis Redis>`
  - [ ] Autres variables du `.env.example`
- [ ] Déployer et attendre le build (~5 min)

### Workers (Celery & Beat)
- [ ] Créer Worker service
  - [ ] Name: `wissal-bois-erp-worker`
  - [ ] Start Command: `celery -A erp worker -l info`
- [ ] Créer Beat service
  - [ ] Name: `wissal-bois-erp-beat`
  - [ ] Start Command: `celery -A erp beat -l info`

**Status** : ⏳ En attente

---

## 🌐 Phase 4⃣ : Frontend Netlify (1 heure)

### Account Setup
- [ ] Créer compte Netlify (https://app.netlify.com)
- [ ] Connecter avec GitHub
- [ ] Autoriser Netlify à accéder à vos repos

### Site Setup
- [ ] Cliquer "Add new site"
- [ ] Importer `wissal-bois-erp` repo
- [ ] Netlify devrait auto-détecter `netlify.toml`
- [ ] Vérifier :
  - [ ] Base directory: `frontend`
  - [ ] Build command: `npm run build`
  - [ ] Publish directory: `dist`

### Environment Variables
- [ ] Aller dans **Site settings** → **Build & deploy** → **Environment**
- [ ] Ajouter :
  - [ ] `VITE_API_URL=https://votre-api.render.com`

### Deploy
- [ ] Cliquer "Deploy site"
- [ ] Attendre le build (~2 min)
- [ ] Vérifier que le site est en ligne ✅

**Status** : ⏳ En attente

---

## 🧪 Phase 5⃣ : Tests (1 heure)

### Frontend Tests
- [ ] Accéder à `https://votre-nom.netlify.app`
- [ ] Vérifier que le site charge ✅
- [ ] Page d'info publique visible
- [ ] Formulaire de connexion accessible

### Backend Tests
- [ ] Accéder à `https://votre-api.render.com/admin/`
- [ ] Page d'admin Django accessible ✅
- [ ] Essayer de se connecter avec compte admin

### API Tests
- [ ] Tester les endpoints API (via Postman ou cURL)
- [ ] GET `/api/` → devrait retourner 200
- [ ] GET `/api/partners/` → devrait retourner JSON
- [ ] POST `/api/token/` avec creds admin → devrait retourner token JWT

### Celery Tasks
- [ ] Vérifier les logs du worker : `celery inspect active`
- [ ] Vérifier que Beat scheduler tourne

### CORS Tests
- [ ] Essayer une requête API depuis le frontend
- [ ] Vérifier qu'il n'y a pas d'erreurs CORS

**Status** : ⏳ En attente

---

## 🔒 Phase 6⃣ : Sécurité & Finalisations (1 heure)

### Secrets
- [ ] Générer une `SECRET_KEY` cryptomorphe :
  ```bash
  python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
  ```
- [ ] Mettre à jour `SECRET_KEY` sur Render
- [ ] Éviter de commiter les secrets

### Certificats SSL
- [ ] ✅ Netlify : Auto HTTPS
- [ ] ✅ Render : Auto HTTPS
- [ ] Vérifier que les URLs sont en `https://` (pas `http://`)

### Backups
- [ ] Render PostgreSQL : Configurer snapshot quotidien
- [ ] Sauvegarder les credentials (password manager)

### Monitoring
- [ ] Activer les logs sur Render
- [ ] Configurer email d'erreurs (optionnel : Sentry)
- [ ] Tester les alertes

### Custom Domain (optionnel)
- [ ] Acheter un domaine (Namecheap, etc.)
- [ ] Connecter à Netlify/Render
- [ ] Configurer DNS
- [ ] Vérifier HTTPS fonctionne

**Status** : ⏳ En attente

---

## 📊 Phase Finale : Launch 🚀

### Pre-Launch Checklist
- [ ] Frontend accessible et fonctionne ✅
- [ ] Backend API en ligne et répond ✅
- [ ] Authentification JWT fonctionne ✅
- [ ] Modules ERP testés ✅
- [ ] Pas d'erreurs dans les logs ✅
- [ ] Performance acceptable (~200ms réponse) ✅

### Launch
- [ ] 🎉 Communiquer l'URL aux utilisateurs
- [ ] 📧 Envoyer les crédits de démo
- [ ] 📚 Partager la documentation
- [ ] 🎓 Former l'équipe si nécessaire

### Post-Launch (suivant)
- [ ] Monitorer les erreurs (checkez les logs)
- [ ] Récolter le feedback utilisateur
- [ ] Migrer les données réelles (si applicable)
- [ ] Configurer les intégrations (email, etc.)

---

## 🔐 Générateur de SECRET_KEY

Lisez `SECRET_KEY` pour Django 6.0 :

```bash
# Option 1 : Via Python Django
python manage.py shell
from django.core.management.utils import get_random_secret_key
print(get_random_secret_key())
exit()

# Option 2 : Via OpenSSL
openssl rand -base64 32

# Option 3 : Service en ligne (⚠️ moins sécurisé)
# https://www.miniwebtool.com/django-secret-key-generator/
```

Copier la clé et l'ajouter sur Render dans les env vars.

---

## ⏱️ Timeline estimée

| Phase | Durée | Cumulatif |
|-------|-------|-----------|
| Phase 1 (Local) | ✅ Fait | ✅ Fait |
| Phase 2 (GitHub) | 30 min | 30 min |
| Phase 3 (Render) | 1-2h | 1.5-2.5h |
| Phase 4 (Netlify) | 1h | 2.5-3.5h |
| Phase 5 (Tests) | 1h | 3.5-4.5h |
| Phase 6 (Sécurité) | 1h | 4.5-5.5h |
| **Total** | | **~5 heures** |

---

## 💰 Coûts finaux

| Service | Prix | Notes |
|---------|------|-------|
| Netlify | **Gratuit** | 0€/mois |
| Render Web | $7 | 1 app Python |
| Render DB | $15 | PostgreSQL 1GB |
| Render Redis | $5 | Cache 250MB |
| **Mensuel** | **$27** | ~27€/mois |

---

## ✅ Vous avez terminé quand...

- ✅ Frontend accessible via Netlify
- ✅ Backend API accessible via Render
- ✅ Tous les tests passent
- ✅ Utilisateurs peuvent se connecter
- ✅ Aucune erreur CORS/SSL
- ✅ Fichiers statiques servies correctement
- ✅ Base de données en ligne
- ✅ Celery tasks executés

---

## 🎊 Bravo! Votre ERP est live! 🚀

Continuez vers : [DEPLOYMENT_RENDER_NETLIFY.md](./DEPLOYMENT_RENDER_NETLIFY.md)
