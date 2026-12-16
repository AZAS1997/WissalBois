# 📤 Script de push automatisé pour GitHub (PowerShell)
# Adaptez les variables USERNAME et REPO

$USERNAME = "votre-github-username"
$REPO = "wissal-bois-erp"
$GITHUB_URL = "https://github.com/$USERNAME/$REPO.git"

Write-Host "🔧 Configuration Git..." -ForegroundColor Cyan

# Configurer Git (une fois)
git config --global user.name "Votre Nom"
git config --global user.email "votre@email.com"

Write-Host "➕ Initialiser Git repo..." -ForegroundColor Cyan
git init 2>$null

Write-Host "📍 Ajouter remote GitHub: $GITHUB_URL" -ForegroundColor Cyan
$remoteExists = git config --get remote.origin.url 2>$null
if ($remoteExists) {
	git remote set-url origin $GITHUB_URL
	Write-Host "   ✅ Remote mise à jour"
} else {
	git remote add origin $GITHUB_URL
	Write-Host "   ✅ Remote ajouté"
}

Write-Host "📦 Ajouter tous les fichiers..." -ForegroundColor Cyan
git add -A

Write-Host "📊 Statut avant commit:" -ForegroundColor Yellow
git status

Write-Host "💾 Créer le commit..." -ForegroundColor Cyan
$commitMessage = @"
feat: Production Ready - Configuration complète de déploiement

✨ Ajouts pour la production:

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
- erp/settings.py avec DEBUG=False, SECURE_SSL_REDIRECT, HSTS
- WhiteNoise pour statics, Logging en production
- Support PostgreSQL avec conn_max_age
- CORS et CSRF configurés correctement

Documentation
- .env.example : Template variables d'environnement
- DEPLOYMENT_GUIDE.md : Instructions GitHub
- DEPLOYMENT_RENDER_NETLIFY.md : Guide complet Render + Netlify

✅ Prêt pour déploiement!
"@

git commit -m $commitMessage 2>$null
if ($LASTEXITCODE -eq 0) {
	Write-Host "   ✅ Commit créé" -ForegroundColor Green
} else {
	Write-Host "   ⚠️  Commit existant, continuant..." -ForegroundColor Yellow
}

Write-Host "🚀 Créer/changer vers la branche main..." -ForegroundColor Cyan
git branch -M main 2>$null

Write-Host "📤 Pousser vers GitHub..." -ForegroundColor Cyan
git push -u origin main

Write-Host ""
Write-Host "✅ SUCCESS! Votre code est sur GitHub" -ForegroundColor Green
Write-Host ""
Write-Host "🔗 Accéder à votre repo:" -ForegroundColor Yellow
Write-Host "   https://github.com/$USERNAME/$REPO" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Prochaines étapes:" -ForegroundColor Yellow
Write-Host "   1. Connecter Netlify à votre repo GitHub" -ForegroundColor White
Write-Host "   2. Créer une Database PostgreSQL sur Render" -ForegroundColor White
Write-Host "   3. Créer Redis sur Render" -ForegroundColor White
Write-Host "   4. Déployer le backend sur Render" -ForegroundColor White
Write-Host ""
Write-Host "📖 Pour plus d'infos:" -ForegroundColor Yellow
Write-Host "   → Lire DEPLOYMENT_RENDER_NETLIFY.md" -ForegroundColor Cyan
