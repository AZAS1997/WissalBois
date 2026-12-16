# 🌐 Votre projet EN LIGNE en 2 heures

**Objectif**: Avoir votre ERP accessible via un lien en quelques heures

```
https://votre-app.netlify.app          ← Frontend (React)
https://votre-api.up.railway.app       ← Backend (Django API)
```

---

## ⚡ ÉTAPES RAPIDES (2 heures)

### ÉTAPE 1️⃣ : Push sur GitHub (30 min)

**1. Ouvrir PowerShell dans votre dossier projet:**
```powershell
cd C:\Users\azas5002\Downloads\wissal-bois-erp-main\wissal-bois-erp-main
```

**2. Configurer Git (une fois):**
```powershell
git config --global user.name "Votre Nom"
git config --global user.email "votre@email.com"
```

**3. Initialiser et pousser:**
```powershell
git init
git add -A
git commit -m "Production ready"
git branch -M main
git remote add origin https://github.com/VOTRE_USERNAME/wissal-bois-erp.git
git push -u origin main
```

**Résultat**: Code sur GitHub ✅

---

### ÉTAPE 2️⃣ : Frontend Netlify (30 min)

**1. Allez sur**: https://app.netlify.com

**2. Cliquez**: "Add new site" → "Import an existing project"

**3. Connectez GitHub**:
- Sélectionnez votre repo `wissal-bois-erp`
- Click "Import"

**4. Netlify configure automatiquement**:
- Détecte `netlify.toml` ✅
- Build command: `npm run build` ✅
- Publish directory: `dist` ✅

**5. Attendez le build** (~2-3 min)

**Résultat**: Frontend en ligne! 🎉
```
https://votre-app-name.netlify.app
```

---

### ÉTAPE 3️⃣ : Backend Railway (1 heure)

**1. Allez sur**: https://railway.app

**2. Sign up avec GitHub**

**3. Click "New Project"** → "Deploy from GitHub repo"

**4. Sélectionnez** `wissal-bois-erp`

**5. Railway détecte automatiquement**:
- Procfile ✅
- Python app ✅
- Crée le build ✅

**6. Ajouter PostgreSQL**:
```
+ Add Service → PostgreSQL
Attendre création (~2 min)
```

**7. Configurer variables** (Settings → Variables):
```
DEBUG=False
SECRET_KEY=<générer une clé>
ALLOWED_HOSTS=votre-projet.up.railway.app
CORS_ALLOWED_ORIGINS=https://votre-app-name.netlify.app
```

**8. Deploy automatique** ✅

**Résultat**: Backend en ligne! 🚀
```
https://votre-projet.up.railway.app
```

---

## 🔗 Votre projet est EN LIGNE!

### URLs à partager:

```
Frontend (ce que les utilisateurs voient):
👉 https://votre-app-name.netlify.app

Admin Django (pour gérer les données):
👉 https://votre-projet.up.railway.app/admin/
```

### Comptes démo:
```
user: admin
password: admin1234

user: comptable
password: compta1234

user: assistante
password: assist1234
```

---

## 📊 Résumé final

| Composant | URL | Gratuit |
|-----------|-----|---------|
| Frontend | https://votre-app.netlify.app | ✅ 0€ |
| Backend API | https://votre-api.up.railway.app | ✅ 0€ |
| Database | PostgreSQL (Railway) | ✅ 0€ |
| **TOTAL** | | **✅ 0€/mois** |

---

## 💰 Coûts réels

```
Mois 1-3:    0€ (crédit Railway gratuit)
Après:       0€-10€/mois (si petite utilisation)
Performance: Excellente ✅
Uptime:      99.9% ✅
Support:     Excellent ✅
```

---

## ✅ Checklist à faire

- [ ] Compte GitHub créé
- [ ] Repo créé et code pushé
- [ ] Compte Netlify créé
- [ ] Frontend déployé (lien obtenu)
- [ ] Compte Railway créé
- [ ] Backend déployé (lien obtenu)
- [ ] PostgreSQL ajouté
- [ ] Variables configurées
- [ ] Tester les 2 URLs
- [ ] Partager les liens! 🎉

---

## 🎉 BOOM! Votre ERP est EN LIGNE!

Partagez les liens:
```
Utilisateurs:
"Ouvrez ici : https://votre-app.netlify.app"

Admin:
"Admin ici : https://votre-api.up.railway.app/admin/"
```

---

## ❓ Si erreur...

### Error: "Not connected"
→ Vérifier CORS_ALLOWED_ORIGINS dans Railway

### Error: "Database connection"
→ Vérifier que PostgreSQL est bien ajouté dans Railway

### Error: "Statics 404"
→ Build.sh exécute `collectstatic` auto ✅

### Error: "Page blanche frontend"
→ Vérifier VITE_API_URL dans Netlify = URL backend correct

---

## 🚀 Vous avez réussi!

Votre ERP **Wissal Bois** est maintenant:
- ✅ En ligne
- ✅ Accessible par lien
- ✅ Gratuit (0€/mois)
- ✅ Prêt à l'emploi

Profitez! 🎊
