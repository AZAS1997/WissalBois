# scripts/run_named_tunnel.ps1
param(
    [string]$Token = $env:CLOUDFLARE_TUNNEL_TOKEN
)

if ([string]::IsNullOrWhiteSpace($Token) -or $Token -eq "VOTRE_TUNNEL_TOKEN") {
    Write-Host "Veuillez définir la variable d'environnement CLOUDFLARE_TUNNEL_TOKEN ou passer -Token '<votre_token>'." -ForegroundColor Red
    exit 1
}

$cloudflaredPath = "$PSScriptRoot\cloudflared.exe"

Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host " Lancement du Tunnel Cloudflare Permanent Wissal Bois" -ForegroundColor Yellow
Write-Host " Protocole: HTTP/2 (Contourne le blocage UDP 7844)" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Yellow

& $cloudflaredPath tunnel --protocol http2 run --token $Token
