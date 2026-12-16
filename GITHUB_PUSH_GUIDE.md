# 📤 Guide pas à pas : Pousser sur GitHub

## ⚠️ Avant de commencer

1. **Git doit être installé** : https://git-scm.com/downloads
2. **Créer un repo vide sur GitHub** : https://github.com/new
   - ✍️ Repository name : `wissal-bois-erp`
   - ✍️ Public ou Private (votre choix)
   - ✅ Ne cochez **PAS** "Initialize with README"
3. **Copier l'URL du repo** (vous en aurez besoin)

---

## 🚀 Procédure complète (Windows PowerShell)

### Étape 1️⃣ : Ouvrir PowerShell dans le dossier du projet

```powershell
# Aller dans le dossier du projet
cd C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main
```

### Étape 2️⃣ : Vérifier que Git est installé

```powershell
git --version
```

Si ça affiche une version (ex: "git version 2.42.0..."), c'est bon ✅

Si ça dit "not found", installez Git : https://git-scm.com/downloads

### Étape 3️⃣ : Configurer Git (une fois seulement)

Remplacez `Votre Nom` et `votre@email.com` :

```powershell
git config --global user.name "Votre Nom"
git config --global user.email "votre@email.com"
```

### Étape 4️⃣ : Initialiser le repo Git (si pas déjà fait)

```powershell
git init
```

### Étape 5️⃣ : Ajouter le remote GitHub

Remplacez `USERNAME` par votre nom d'utilisateur GitHub :

```powershell
git remote add origin https://github.com/USERNAME/wissal-bois-erp.git
```

**Ou si vous avez SSH configuré** :
```powershell
git remote set-url origin git@github.com:USERNAME/wissal-bois-erp.git
```

### Étape 6️⃣ : Vérifier le remote

```powershell
git remote -v
```

Vous devriez voir :
```
origin  https://github.com/USERNAME/wissal-bois-erp.git (fetch)
origin  https://github.com/USERNAME/wissal-bois-erp.git (push)
```

### Étape 7️⃣ : Ajouter tous les fichiers

```powershell
git add -A
```

### Étape 8️⃣ : Vérifier le statut (optionnel)

```powershell
git status
```

Vous devriez voir tous les fichiers en vert (new files)

### Étape 9️⃣ : Créer le commit

```powershell
git commit -m "feat: Production ready - Configuration complète de déploiement

- Ajouter build.sh pour migrations et build frontend
- Ajouter Procfile pour Render (web, worker, beat)
- Ajouter runtime.txt (Python 3.12.7)
- Mettre à jour requirements.txt pour production
- Mettre à jour settings.py pour production (HSTS, WhiteNoise)
- Configurer vite.config.ts pour production
- Ajouter netlify.toml pour déploiement Netlify
- Créer .env.example avec toutes les variables requises"
```

### Étape 🔟 : Créer la branche main

```powershell
git branch -M main
```

### Étape 1️⃣1️⃣ : Pousser vers GitHub 🚀

```powershell
git push -u origin main
```

⏳ Cela peut prendre 30 secondes à 2 minutes selon votre connexion.

Si c'est la première fois, GitHub vous demandera de vous authentifier :
- 📱 Suivez les instructions (browser login ou token)
- ✅ Autorisez

---

## ✅ Vérifier que ça a marché

1. Allez sur https://github.com/USERNAME/wissal-bois-erp
2. Vous devriez voir tous vos fichiers ✅
3. Le commit devrait s'afficher

---

## 🔴 Problèmes courants et solutions

### ❌ Error: "fatal: not a git repository"
→ Vous n'êtes pas dans le bon dossier
→ Vérifiez : `cd C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main`
→ Puis : `git init`

### ❌ Error: "fatal: remote origin already exists"
→ Le remote est déjà configuré
→ Solution : `git remote set-url origin https://github.com/USERNAME/wissal-bois-erp.git`

### ❌ Error: "git is not recognized"
→ Git n'est pas installé
→ Solution : Installez depuis https://git-scm.com/downloads
→ Redémarrez PowerShell après installation

### ❌ Error: "Permission denied (publickey)"
→ Problème d'authentification SSH
→ Solution : Utilisez HTTPS au lieu de SSH
→ Ou : Générez une clé SSH (Google "git SSH key")

### ❌ Error: "couldn't resolve host"
→ Problème de connexion internet
→ Solution : Vérifiez votre connexion WiFi/Ethernet

### ❌ Empty repository
→ Tous les fichiers ne sont pas en ligne
→ Solution : Vérifiez que vous avez fait `git add -A` avant commit

---

## 📋 Utilisation automatisée (optionnel)

Si vous avez PowerShell 5+, vous pouvez utiliser le script fourni :

```powershell
# Éditer le script pour remplacer USERNAME
notepad push-to-github.ps1

# Exécuter
.\push-to-github.ps1
```

---

## 🎉 Prochaines étapes

Une fois le push réussi ✅ :

1. Allez dans [DEPLOYMENT_RENDER_NETLIFY.md](./DEPLOYMENT_RENDER_NETLIFY.md)
2. Connectez Netlify à votre repo GitHub
3. Déployez le backend sur Render
4. Votre ERP sera accessible en ligne ! 🚀

---

## 💡 Tips

- 📌 Sauvegardez vos commits régulièrement avec : `git push`
- 🔐 Créez toujours un `.env.local` pour les secrets (ne pas commiter)
- 🌿 Utilisez les branches pour les features : `git checkout -b feature/nom`
- 🔍 Vérifiez les changements avant de commiter : `git diff`

---

**Besoin d'aide?** Consultez :
- [GitHub Docs](https://docs.github.com)
- [Git Tutorial](https://git-scm.com/book/en/v2)
