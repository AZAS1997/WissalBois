# ERP Wissal Bois (Django)

Système de gestion intégré (ERP) pour Wissal Bois avec design bois chaleureux et professionnel.

## 🚀 Déploiement en production

Ce projet est **prêt pour la production** ! 

Pour déployer sur Netlify (frontend) + Render (backend) :
1. Lisez [DEPLOYMENT_RENDER_NETLIFY.md](./DEPLOYMENT_RENDER_NETLIFY.md)
2. Exécutez `push-to-github.ps1` pour pousser sur GitHub
3. Suivez les étapes dans le guide déploiement

**État actuel** : ✅ Production Ready (voir [PRODUCTION_READY.md](./PRODUCTION_READY.md))

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [PRODUCTION_READY.md](./PRODUCTION_READY.md) | ✅ Checklist & résumé production |
| [DEPLOYMENT_RENDER_NETLIFY.md](./DEPLOYMENT_RENDER_NETLIFY.md) | 🚀 Guide complet de déploiement |
| [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) | 📤 Instructions GitHub push |

---

## 🎯 Démarrage rapide (Développement local)

### Installation
1. Activer l'environnement virtuel (déjà configuré dans le workspace)
2. Installer les dépendances Python :
   ```bash
   pip install -r requirements.txt
   ```
3. Installer les dépendances frontend :
   ```bash
   cd frontend
   npm install
   ```

### Démarrage
1. Lancer les migrations :
   ```bash
   python manage.py migrate
   ```
2. Charger des données de démo :
   ```bash
   python manage.py seed_demo
   ```
3. Démarrer le serveur Django :
   ```bash
   python manage.py runserver
   ```
4. Dans un autre terminal, démarrer le frontend :
   ```bash
   cd frontend
   npm run dev
   ```

### Accès local
- **Frontend** : http://localhost:5173
- **Backend API** : http://localhost:8000/api/
- **Admin Django** : http://localhost:8000/admin/
- **Page info** : http://localhost:8000/info/

---

## 📋 Comptes de démonstration

| Compte | Identifiant | Mot de passe |
|--------|-------------|--------------|
| Admin | `admin` | `admin1234` |
| Comptable | `comptable` | `compta1234` |
| Assistante | `assistante` | `assist1234` |

---

## 📦 Modules inclus

### ✅ Complètement fonctionnels
- **Tableau de bord** - KPIs et analytics
- **Partenaires** - Clients et fournisseurs
- **Inventaire** - Produits, entrepôts, mouvements
- **Ventes** - Commandes, livraisons, factures
- **Achats** - Commandes, factures fournisseurs
- **Production** - BOM (nomenclatures), ordres de fabrication
- **RH** - Gestion des employés
- **Comptabilité** - Comptes, journaux (accès restreint)

---

## 🔒 Architecture de sécurité

Production :
- ✅ HTTPS/SSL (Netlify, Render)
- ✅ HSTS headers
- ✅ Content Security Policy
- ✅ CORS whitelist configuré
- ✅ CSRF protection
- ✅ JWT tokens avec refresh rotation
- ✅ OAuth2 (django-allauth)
- ✅ Permissions par rôle (django-guardian)

Local : 
- ✅ SQLite avec DEBUG=True

---

## 📚 Tech Stack

### Frontend
- **React** 18.3 + **Vite** 5.4
- **Lucide Icons** pour les icônes
- **Axios** pour les requêtes API
- **Déploiement** : Netlify

### Backend
- **Django** 6.0 + **DRF** 3.15
- **PostgreSQL** en production (SQLite en dev)
- **Redis** pour Celery
- **Celery** + **Beat** pour les tâches asynchrones
- **Gunicorn** pour le serveur WSGI
- **WhiteNoise** pour les fichiers statiques
- **Déploiement** : Render.com

### DevOps
- **Docker** compatible (Procfile)
- **CI/CD** : Netlify + Render auto-deploy
- **Database** : PostgreSQL (Render fourni)
- **Cache** : Redis (Render fourni)

---

## 🌍 Hébergement

### URLs de production
- 🌐 **Frontend** : `https://votre-app.netlify.app`
- 🔌 **API** : `https://votre-api.render.com`

### Coûts estimés
- **Netlify** : Gratuit (déploiements illimités)
- **Render** : ~$27/mois (Web + PostgreSQL + Redis)

---

## 📊 Performance

Frontend :
- Bundle size : ~135KB gzipped
- Build time : ~2.3s
- Minification : esbuild

Backend :
- Gunicorn workers : auto (2 par défaut)
- Database connections : pooled
- Cache : Redis

---

## 🆘 Dépannage

### Erreur "Module not found"
→ Mettez à jour `requirements.txt` et redéployez via git push

### Erreur "Database connection refused"  
→ Vérifiez que PostgreSQL est actif sur Render

### Erreur CORS blocked
→ Vérifiez `CORS_ALLOWED_ORIGINS` dans `erp/settings.py`

### Build échoue sur Netlify
→ Vérifiez que `npm run build` fonctionne localement

---

## 📞 Support & Ressources

- 📖 [Django Docs](https://docs.djangoproject.com/)
- 📖 [Render Docs](https://docs.render.com)
- 📖 [Netlify Docs](https://docs.netlify.com)
- 💬 [Django Discord](https://discord.gg/django)

---

## 📝 Licence

Propriétaire - Wissal Bois

---

**Projet crée en 2024** | **Version** 0.1.0 | **Status** ✅ Production Ready

