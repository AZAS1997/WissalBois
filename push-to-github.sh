#!/bin/bash
# 📤 Script de push automatisé pour GitHub
# Adaptez USERNAME et REPO à votre situation

set -e  # Exit on error

USERNAME="votre-github-username"
REPO="wissal-bois-erp"

echo "🔧 Configuration Git..."

# Configurer Git (une fois)
git config --global user.name "Votre Nom"
git config --global user.email "votre@email.com"

echo "➕ Initialiser Git repo..."
git init || true

echo "📍 Ajouter remote GitHub..."
git remote add origin https://github.com/$USERNAME/$REPO.git 2>/dev/null || git remote set-url origin https://github.com/$USERNAME/$REPO.git

echo "📦 Ajouter tous les fichiers..."
git add -A

echo "📊 Statut avant commit :"
git status

echo "💾 Créer le commit..."
git commit -m "feat: Production Ready - Configuration complète de déploiement

✨ Ajouts pour la production :

Frontend (React + Vite)
- netlify.toml : Configuration Netlify CI/CD
- vite.config.ts : Optimisations build production
- Variables d'environnement VITE_API_URL

Backend (Django)
- build.sh : Script de migration, collecte statics, seed data
- Procfile : Configuration Render (web, worker, beat)
- runtime.txt : Python 3.12.7 pour Render
- requirements.txt : Dépendances production with:
  - dj-database-url pour PostgreSQL
  - django-environ pour variables d'env
  - whitenoise pour statics
  - gunicorn pour serveur WSGI
  - celery + redis pour tasks

Configuration Django
- erp/settings.py : 
  - DEBUG=False en production
  - SECURE_SSL_REDIRECT, SESSION_COOKIE_SECURE
  - HSTS headers
  - WhiteNoise pour statics
  - Logging en production
  - Support PostgreSQL avec conn_max_age

Documentation
- .env.example : Template variables d'environnement
- DEPLOYMENT_GUIDE.md : Instructions GitHub
- DEPLOYMENT_RENDER_NETLIFY.md : Guide complet Render + Netlify

✅ Prêt pour déploiement !" 2>/dev/null || echo "⚠️ Commit existant, continuant..."

echo "🚀 Créer/changer vers la branche main..."
git branch -M main || true

echo "📤 Pousser vers GitHub..."
git push -u origin main

echo ""
echo "✅ SUCCESS! Votre code est sur GitHub"
echo ""
echo "🔗 Accéder à votre repo:"
echo "   https://github.com/$USERNAME/$REPO"
echo ""
echo "🚀 Prochaines étapes:"
echo "   1. Connecter Netlify à votre repo GitHub"
echo "   2. Créer une Database PostgreSQL sur Render"
echo "   3. Créer Redis sur Render"
echo "   4. Déployer le backend sur Render"
echo ""
echo "📖 Pour plus d'infos:"
echo "   → Lire DEPLOYMENT_RENDER_NETLIFY.md"
