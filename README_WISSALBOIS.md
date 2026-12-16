# 🏭 Wissal Bois ERP

**Système de Gestion Intégré (ERP) pour Wissal Bois - Django + React + Vite**

---

## 📋 À propos

Wissal Bois ERP est une application web complète de gestion intégrée pour une entreprise de bois. Elle combine:

- **Backend**: Django REST Framework avec modules métier complets
- **Frontend**: React 18 + Vite pour une interface moderne
- **Base de données**: SQLite (développement) / PostgreSQL (production)
- **Authentification**: JWT + Django Allauth
- **Tasks asynchrones**: Celery + Redis (optionnel)

---

## 🎯 Modules

```
✓ Accounts      - Gestion des utilisateurs et authentification
✓ Dashboard     - Tableau de bord principal
✓ Inventory     - Gestion des stocks
✓ Sales         - Gestion des ventes
✓ Purchases     - Gestion des achats
✓ Production    - Gestion de la production
✓ Accounting    - Comptabilité
✓ HR            - Ressources humaines
✓ Partners      - Gestion des partenaires
```

---

## 🚀 Déploiement Rapide

### Option 1: PythonAnywhere (Gratuit)

```bash
# 1. Créer compte: https://www.pythonanywhere.com
# 2. Cloner repo:
git clone https://github.com/AZAS1997/wissalbois.git

# 3. Installer dépendances:
pip install -r requirements_pythonanywhere.txt

# 4. Migrations:
python manage.py migrate

# 5. Static files:
python manage.py collectstatic --noinput

# 6. Créer admin:
python manage.py createsuperuser
```

**Guide complet**: Voir `PYTHONANYWHERE_DEPLOY_COMPLET.md`

---

### Option 2: Docker + Render

```bash
# Prêt pour déploiement avec Procfile
# Backend: Render.com
# Frontend: Netlify.app
```

---

## 💻 Développement Local

### Prérequis
```
- Python 3.10+
- Node.js 18+
- pip et npm
```

### Setup Backend

```bash
# 1. Créer virtualenv
python -m venv venv
source venv/bin/activate  # ou: venv\Scripts\activate (Windows)

# 2. Installer dépendances
pip install -r requirements.txt

# 3. Migrations
python manage.py migrate

# 4. Créer superuser
python manage.py createsuperuser

# 5. Lancer serveur
python manage.py runserver
```

**Backend accessible**: http://localhost:8000

---

### Setup Frontend

```bash
# 1. Aller au dossier frontend
cd frontend

# 2. Installer dépendances
npm install

# 3. Lancer serveur dev
npm run dev
```

**Frontend accessible**: http://localhost:5173

---

## 📝 Configuration

### Variables d'environnement

Créer un fichier `.env` basé sur `.env.example`:

```bash
cp .env.example .env
```

**Contenu minimal**:
```
DEBUG=True
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
REDIS_URL=redis://localhost:6379/0
```

---

## 🔧 Commandes utiles

```bash
# Migrations
python manage.py makemigrations
python manage.py migrate

# Static files
python manage.py collectstatic --noinput

# Créer superuser
python manage.py createsuperuser

# Tests
pytest

# Shell Django
python manage.py shell

# Build frontend
cd frontend && npm run build
```

---

## 📂 Structure

```
wissalbois/
├── erp/                          # Configuration Django
│   ├── settings.py              # Settings (adapté PythonAnywhere)
│   ├── wsgi.py
│   ├── urls.py
│   └── ...
├── apps/                        # Modules métier
│   ├── accounts/
│   ├── dashboard/
│   ├── inventory/
│   ├── sales/
│   ├── purchases/
│   ├── production/
│   ├── accounting/
│   ├── hr/
│   └── partners/
├── frontend/                    # React + Vite
│   ├── src/
│   ├── public/
│   ├── vite.config.ts
│   ├── package.json
│   └── dist/                    # Build output
├── static/                      # Static files
├── media/                       # User uploads
├── manage.py
├── requirements.txt             # Dépendances complet
├── requirements_pythonanywhere.txt  # Version optimisée
├── .env.example
├── netlify.toml                 # Config Netlify
├── Procfile                     # Config Render
├── build.sh
├── runtime.txt
└── README.md                    # Ce fichier
```

---

## 🔐 Sécurité

```
⚠️ IMPORTANT:
- Jamais commitez .env
- Générez une SECRET_KEY unique
- En production: DEBUG=False
- HTTPS obligatoire
- Validez toutes les entrées
```

---

## 🌐 URLs API

```
/api/                           - API root
/admin/                         - Django admin
/accounts/                      - Authentification
/api/dashboard/                 - Dashboard data
/api/inventory/                 - Stocks
/api/sales/                     - Ventes
/api/purchases/                 - Achats
/api/production/                - Production
/api/accounting/                - Comptabilité
/api/hr/                        - RH
/api/partners/                  - Partenaires
```

---

## 📚 Documentation Complète

- **Déploiement PythonAnywhere**: `PYTHONANYWHERE_DEPLOY_COMPLET.md`
- **Configuration Settings**: `PYTHONANYWHERE_SETTINGS.md`
- **Requirements**: `REQUIREMENTS_EXPLANATION.md`
- **Django Docs**: https://docs.djangoproject.com/
- **React Docs**: https://react.dev/

---

## 👥 Auteur

Wissal Bois ERP - 2024

---

## 📄 License

[Spécifier votre license]

---

## 🤝 Support

Pour des questions ou problèmes:
1. Vérifiez les logs: `python manage.py` ou console navigateur
2. Consultez la documentation complète
3. Testez en développement local d'abord

---

## 🎯 Checklist Déploiement

```
□ Code dans GitHub (wissalbois)
□ .env créé avec variables correctes
□ Migrations exécutées
□ Static files collectés
□ Admin utilisateur créé
□ Test API: http://localhost:8000/api/
□ Build frontend: npm run build
□ Pas d'erreurs dans la console
□ Prêt pour PythonAnywhere/Render/Netlify!
```

---

**À vous de jouer!** 🚀
