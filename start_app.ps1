# start_app.ps1
# Script de lancement tout-en-un pour Wissal Bois ERP

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Démarrage complet de Wissal Bois ERP & Accès Distant" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Démarrage des conteneurs Docker (PostgreSQL, Django, Redis, Celery)
Write-Host "`n[1/3] Démarrage des services Docker (Base de données & API)..." -ForegroundColor Yellow
docker-compose up -d

# 2. Lancement du Frontend Web Vite dans une fenêtre dédiée
Write-Host "[2/3] Démarrage du serveur Web Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npx vite --host 0.0.0.0 --port 5173"

Start-Sleep -Seconds 4

# 3. Lancement du Tunnel Sécurisé Cloudflare
Write-Host "[3/3] Connexion au Tunnel Cloudflare pour accès distant..." -ForegroundColor Green
& "$PSScriptRoot\scripts\start_remote_tunnel.ps1"
