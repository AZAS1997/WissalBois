# Guide d'Accès à Distance pour Wissal Bois ERP
## Hébergement sur PC Local Toujours Allumé (Sans Déploiement Cloud)

Ce guide détaille comment accéder à l'ERP depuis **n'importe où (smartphones, 4G, domicile des collaborateurs, chantiers)** sans payer d'hébergement Cloud, directement depuis votre PC local Windows qui reste allumé.

---

## 🏆 Solution 1 (Recommandée) : Cloudflare Tunnel
> **100% Gratuit, Certificat HTTPS automatique, ZÉRO configuration sur votre routeur/box, fonctionne avec IP dynamique et 4G.**

Les box internet au Maroc (Maroc Telecom, Inwi, Orange) utilisent souvent le **CGNAT** et bloquent les connexions entrantes directes. Le **Tunnel Cloudflare** résout ce problème en créant un pont sortant sécurisé et chiffré vers le réseau Cloudflare.

### Option A : Démarrage Rapide Immédiat (Test en 1 minute)
Un script automatique est prêt dans le projet :
1. Ouvrez PowerShell et exécutez :
   ```powershell
   .\scripts\start_remote_tunnel.ps1
   ```
2. Le script télécharge automatiquement l'utilitaire officiel et affiche une adresse HTTPS publique du type :
   `https://xxx-xxx-xxx.trycloudflare.com`
3. Vous pouvez ouvrir ce lien directement depuis votre smartphone ou un ordinateur hors du bureau !

---

### Option B : Nom de Domaine Fixe Permanent (Gratuit)
Pour avoir une adresse fixe du type `https://erp.wissalbois.com` ou `https://wissalbois.trycloudflare.com` :
1. Créez un compte gratuit sur [Cloudflare.com](https://dash.cloudflare.com/).
2. Allez dans **Zero Trust** > **Networks** > **Tunnels**.
3. Cliquez sur **Create a Tunnel**, donnez-lui un nom (ex: `wissalbois-pc`).
4. Choisissez **Windows**, Cloudflare vous donnera une commande avec un jeton `TUNNEL_TOKEN`.
5. Dans `docker-compose.yml`, vous pouvez simplement activer le service tunnel :
   ```yaml
   tunnel:
     image: cloudflare/cloudflared:latest
     restart: always
     command: tunnel --protocol http2 run
     environment:
       - TUNNEL_TOKEN=VOTRE_TOKEN_ICI
   ```
6. Dans le tableau de bord Cloudflare, configurez le routage :
   - **Service** : `HTTP`
   - **URL** : `localhost:5173` (ou `nginx:80`)
7. **Résultat** : L'accès fonctionne 24h/24 avec votre propre domaine, sans jamais ouvrir de port sur votre box.

---

### Démarrage Automatique au Démarrage de Windows (Service Windows)
Pour que le tunnel démarre automatiquement si le PC redémarre (sans avoir à ouvrir de session) :
```powershell
.\scripts\cloudflared.exe service install VOTRE_TOKEN
```
> [!TIP]
> Si votre FAI filtre le port UDP 7844 (QUIC), le script `start_remote_tunnel.ps1` utilise automatiquement `--protocol http2` qui passe par les ports TCP standards (443) autorisés partout.

---

## 🌐 Solution 2 : DuckDNS (DNS Dynamique Classique)
> **Utilise un nom de domaine gratuit `votre-nom.duckdns.org`. Nécessite une redirection de port sur votre box internet.**

### Étape 1 : Créer votre sous-domaine DuckDNS
1. Rendez-vous sur [https://www.duckdns.org](https://www.duckdns.org) et connectez-vous.
2. Créez un sous-domaine (ex: `wissalbois`).
3. Notez votre **Token** (chaîne de caractères secrète).

### Étape 2 : Redirection de Port sur le Routeur (Box Internet)
1. Accédez à l'interface de votre routeur (généralement `http://192.168.1.1`).
2. Allez dans la section **NAT / Port Forwarding**.
3. Ajoutez une règle :
   - **Port externe** : `5173` (ou `80`)
   - **Port interne** : `5173` (ou `80`)
   - **IP locale** : L'adresse IP fixe locale du PC (ex: `192.168.1.100`)

### Étape 3 : Automatiser la Mise à Jour de l'IP
Exécutez le script fourni :
```powershell
.\scripts\duckdns_update.ps1 -Domain "wissalbois" -Token "votre-token-ici"
```
Pour le rendre permanent, planifiez ce script dans le **Planificateur de tâches Windows** pour s'exécuter toutes les 5 ou 10 minutes.

---

## 🔒 Résumé Comparatif

| Critère | Cloudflare Tunnel | DuckDNS Classique |
| :--- | :--- | :--- |
| **Coût** | Gratuit | Gratuit |
| **Ouverture de port routeur (NAT)** | ❌ **Non requise (Zéro config)** | ⚠️ **Obligatoire (Port 80/5173)** |
| **Compatible Box 4G / Fibre CGNAT** | ✅ **Oui (100% garanti)** | ❌ Non (si CGNAT actif) |
| **Certificat SSL / HTTPS** | ✅ **Automatique & Sécurisé** | ⚠️ Configuration manuelle |
| **Démarrage auto PC allumé** | ✅ **Service Windows d'arrière-plan** | ⚠️ Tâche planifiée |
