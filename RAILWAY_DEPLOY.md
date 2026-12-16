# 🚀 Deploy Django GRATUIT sur Railway (5 minutes!)

**Railway** = La meilleure option gratuite pour votre backend Django

---

## ⚡ Setup ultra-rapide (5 min)

### 1️⃣ Créer compte Railway
```
https://railway.app
→ Sign up with GitHub
→ Autoriser Railway
```

### 2️⃣ Importer votre repo
```
Dashboard → New Project
→ Deploy from GitHub repo
→ Sélectionner : wissal-bois-erp
→ Railway détecte Procfile automatiquement ✅
```

### 3️⃣ Ajouter PostgreSQL
```
+ Add Service
→ PostgreSQL
→ Railway crée la DB (2 min)
→ Variable DATABASE_URL créée AUTO ✅
```

### 4️⃣ Configurer les secrets
```
Variables (Railway détecte automatiquement) :
- DEBUG = False
- SECRET_KEY = (générer une clé)
- ALLOWED_HOSTS = votre-projet.up.railway.app
- DATABASE_URL = (auto-generated par Railway)
```

### 5️⃣ Deploy automatique
```
Railway voit :
- Procfile ✅
- requirements.txt ✅
- Python app ✅
→ Click Deploy
→ Attendre 5-10 min
→ ✅ DONE!
```

---

## 📍 Votre backend en ligne

```
URL de production :
https://votre-projet.up.railway.app

Admin Django :
https://votre-projet.up.railway.app/admin/

API endpoints :
https://votre-projet.up.railway.app/api/
```

---

## 💰 Coûts réels Railway

### Crédit gratuit
- **$5/mois gratuit** = 16 heures/jour serveur
- Django server : ~$0.30/heure
- PostgreSQL : Inclus gratuit
- Total : **0€ au démarrage**

### Après croissance (optionnel)
```
Usage réel :
- 100k requêtes/jour    = ~$5-10
- 1M requêtes/jour      = ~$20-30
- Vous payez que ce que vous utilisez
```

---

## 🔧 Modifier pour Railway

### Étape 1 : Vérifier Procfile
```procfile
release: bash build.sh
web: gunicorn erp.wsgi
```

✅ Bon tel quel pour Railway

### Étape 2 : Vérifier requirements.txt
```
Railway installe automatiquement
pip install -r requirements.txt
```

✅ Déjà bon

### Étape 3 : Vérifier .env.example
```
DATABASE_URL = (Railway fournit automatiquement)
SECRET_KEY   = (À ajouter manuellement)
DEBUG        = False
```

✅ Prêt

---

## 📋 Checklist Railway Deploy

### Avant de push
- [ ] Procfile validé
- [ ] requirements.txt à jour
- [ ] .env.example avec tous les secrets
- [ ] Code pushé sur GitHub

### Setup Railway (5 min)
- [ ] Compte Railway créé
- [ ] Repo GitHub importé
- [ ] PostgreSQL ajouté
- [ ] Variables configurées
- [ ] Deploy lancé

### Après deploy (test)
- [ ] URL backend accessible
- [ ] Admin Django charge
- [ ] API /api/ répond 200
- [ ] PostgreSQL connectée

---

## ✅ Vérification

Après deploy, tester via votre navigateur :

```
https://votre-projet.up.railway.app/admin/
→ Devrait charger page Django admin

https://votre-projet.up.railway.app/api/
→ Devrait répondre JSON
```

---

## 🎉 Coûts finaux

```
Frontend (Netlify)  : 0€/mois ✅
Backend (Railway)   : 0€/mois ✅ (crédit gratuit)
Database (Railway)  : 0€/mois ✅ (inclus)
─────────────────────────────────
TOTAL              : 0€/mois! 🎉
```

**Votre ERP complet en ligne = TOTALEMENT GRATUIT!**

---

## 📚 Prochaine étape

Continuer vers : [QUICK_DEPLOY.md](./QUICK_DEPLOY.md)

Mais cette fois :
- Remplacer Render par Railway
- Personnellement même config!
