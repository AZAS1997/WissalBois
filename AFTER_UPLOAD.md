# 🎬 APRÈS L'UPLOAD - ÉTAPES SUIVANTES

## ✅ Après avoir uploadé les fichiers sur GitHub:

```
Vous committerez les changements
GitHub affiche tous vos fichiers
```

---

## ÉTAPE 3: Railway auto-déploie (5-10 min)

### Allez à:
```
https://railway.app
```

### Login:
```
GitHub login (vous êtes déjà connecté)
```

### Vous verrez:
```
Votre projet "wissal" en construction
Status: 🟡 Building...
```

### Attendre:
```
Status change to: 🟢 Running
(peut prendre 5-10 minutes)
```

---

## ÉTAPE 4: Configurer les variables (si nécessaire)

Si Railway montre des erreurs dans les LOGS:

### Allez à:
```
Railway dashboard → Your Project → Variables
```

### Ajouter si manquent:
```
DEBUG = False
SECRET_KEY = (quelque chose de random, 50+ caractères)
ALLOWED_HOSTS = your-app.up.railway.app
VITE_API_URL = https://your-app.up.railway.app
CORS_ALLOWED_ORIGINS = https://your-netlify-url.netlify.app
```

### Save → Railway redéploie auto

---

## ÉTAPE 5: Test

Quand Railway dit 🟢 Running:

### Allez à:
```
https://your-app.up.railway.app/api/
```

**Vous devez voir:**
- Soit: "DRF API" page
- Soit: Pas "Not Found"

= ✅ SUCCESS!

---

## ÉTAPE 6: Frontend Netlify (optionnel)

Si vous voulez aussi le frontend en ligne:

### Allez à:
```
https://app.netlify.com
```

### GitHub login
### "Add new site" → "Import existing project"
### Select: wissal repository
### Build settings:
```
Build command: cd frontend && npm run build
Publish directory: frontend/dist
```

### Deploy!

---

## 🎉 RÉSULTAT FINAL:

```
Frontend: https://your-netlify-app.netlify.app
Backend:  https://your-railway-app.up.railway.app
Admin:    https://your-railway-app.up.railway.app/admin/

Admin credentials (default - CHANGEZ APRÈS!):
  Username: admin
  Password: admin1234
```

---

## 📞 SI ERREUR:

**After upload, if Railway shows 🔴 Failed:**

1. Click "Logs" tab
2. Find the red error message
3. Tell me the exact error
4. I'll fix it!

---

## C'EST TOUT!

- Upload files → Railway auto-builds → Done!
- Plus Netlify (optionnel) → Frontend aussi live

**Questions?** Relancez-moi! 💪
