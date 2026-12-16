# scripts/start_remote_tunnel.ps1
# Script de lancement du Tunnel Cloudflare (Accès DNS à distance gratuit sans ouverture de port)

$cloudflaredPath = "$PSScriptRoot\cloudflared.exe"

if (-not (Test-Path $cloudflaredPath)) {
    Write-Host "Téléchargement de l'exécutable officiel cloudflared..." -ForegroundColor Cyan
    $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    Invoke-WebRequest -Uri $url -OutFile $cloudflaredPath
    Write-Host "Téléchargement terminé avec succès." -ForegroundColor Green
}

# Vérifier si le serveur Frontend (Vite) tourne sur le port 5173
$portOpen = (Test-NetConnection -ComputerName 127.0.0.1 -Port 5173 -InformationLevel Quiet -WarningAction SilentlyContinue)
if (-not $portOpen) {
    Write-Host "Le serveur Frontend (port 5173) n'était pas actif. Démarrage automatique de Vite..." -ForegroundColor Yellow
    $frontendDir = Join-Path (Split-Path $PSScriptRoot -Parent) "frontend"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; npx vite --host 0.0.0.0 --port 5173"
    Start-Sleep -Seconds 4
}

Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host " Démarrage du Tunnel Sécurisé pour Wissal Bois ERP" -ForegroundColor Yellow
Write-Host " Protocole HTTP/2 activé (contourne le blocage UDP/QUIC des FAI)" -ForegroundColor Cyan
Write-Host " Accessible depuis n'importe quel réseau (4G, Wi-Fi externe)" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Yellow

# Lancement du tunnel en HTTP/2 (recommandé lorsque le port UDP 7844 est filtré par le FAI/routeur)
& $cloudflaredPath tunnel --protocol http2 --url http://localhost:5173
