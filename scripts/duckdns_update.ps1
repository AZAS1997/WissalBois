# scripts/duckdns_update.ps1
# Script de mise à jour Dynamic DNS DuckDNS (pour PC local toujours allumé)

param(
    [string]$Domain = "VOTRE_SOUS_DOMAINE",  # Exemple: wissalbois pour wissalbois.duckdns.org
    [string]$Token = "VOTRE_TOKEN_DUCKDNS"
)

if ($Domain -eq "VOTRE_SOUS_DOMAINE" -or $Token -eq "VOTRE_TOKEN_DUCKDNS") {
    Write-Host "Veuillez renseigner votre domaine et token DuckDNS :" -ForegroundColor Red
    Write-Host "Exemple: .\scripts\duckdns_update.ps1 -Domain 'wissalbois' -Token 'xxxx-xxxx-xxxx'" -ForegroundColor Yellow
    exit 1
}

$url = "https://www.duckdns.org/update?domains=$Domain&token=$Token&ip="
try {
    $response = Invoke-RestMethod -Uri $url -Method Get
    if ($response -eq "OK") {
        Write-Host "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] Mise à jour DuckDNS réussie pour $Domain.duckdns.org" -ForegroundColor Green
    } else {
        Write-Host "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] Réponse DuckDNS : $response" -ForegroundColor Yellow
    }
} catch {
    Write-Host "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] Erreur mise à jour DuckDNS : $_" -ForegroundColor Red
}
