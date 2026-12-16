# 📤 Guide Immédiat : Pousser sur GitHub EN 5 MINUTES

**Vous êtes ici** : Votre projet est prêt localement. Vous avez besoin de le pousser sur GitHub.

---

## ⚡ Procédure ultra rapide (Windows)

### 1️⃣ Installer Git (si pas déjà)
```
https://git-scm.com/download/win
→ Installer avec options par défaut
→ Redémarrer PowerShell
```

### 2️⃣ Créer un repo GitHub vide
```
https://github.com/new
→ Repository name: wissal-bois-erp
→ Cliquer "Create repository"
→ Copier l'URL HTTPS
```

### 3️⃣ Ouvrir PowerShell dans le dossier du projet
```powershell
cd C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main
```

### 4️⃣ Copier-Coller cette commande (remplacer USERNAME)
```powershell
git config --global user.name "Votre Nom"; git config --global user.email "votre@email.com"; git init; git remote add origin https://github.com/VOTRE_USERNAME/wissal-bois-erp.git; git add -A; git commit -m "feat: Production ready"; git branch -M main; git push -u origin main
```

### 5️⃣ Valider l'authentification
- Si GitHub demande, autoriser dans le browser
- Mots de passe: utiliser un Personal Access Token (voir ci-après)

---

## 🔐 Générer un Personal Access Token (si nécessaire)

Si GitHub vous demande un "password", utilisez un token:

1. Allez sur : https://github.com/settings/tokens
2. Cliquez "Generate new token (classic)"
3. Donnez un nom : "wissal-erp-push"
4. Cochez "repo" (full control)
5. Cliquez "Generate token"
6. **Copier le token** (ne s'affiche qu'une fois !)
7. Utiliser comme password en PowerShell

---

## ✅ Vérifier que ça a marché

Allez sur : `https://github.com/VOTRE_USERNAME/wissal-bois-erp`

Vous devriez voir :
- ✅ Tous vos fichiers
- ✅ Le commit "feat: Production ready..."
- ✅ README.md s'affiche

---

## 🚀 Maintenant, continuer vers le déploiement

Une fois le code sur GitHub ✅

Lire : [DEPLOYMENT_RENDER_NETLIFY.md](./DEPLOYMENT_RENDER_NETLIFY.md)

Ou suivre : [QUICK_DEPLOY.md](./QUICK_DEPLOY.md)

---

**C'est tout!** Votre code est maintenant en ligne. 🎉

Continuez vers le déploiement production...
