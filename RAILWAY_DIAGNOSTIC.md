# 🔧 DIAGNOSTIC - Erreur Railway "Not Found"

## C'est quoi le problème?

L'erreur "Not Found - The train has not arrived at the station" signifie:
- ❌ Soit le build a échoué
- ❌ Soit l'app a crashé après build
- ❌ Soit les env vars manquent
- ❌ Soit Procfile n'est pas bon

## Comment on regarde dans Railway?

### STEP 1: Ouvrir Railway dashboard
```
1. Va sur: https://railway.app
2. Log in avec GitHub
3. Select ton projet "wissal-bois-erp"
4. Tu arrives sur le dashboard
```

### STEP 2: Voir le BUILD STATUS

Sur ton tableau de bord Railway, cherche:
```
┌─────────────────────────────────────┐
│  SERVICES                           │
├─────────────────────────────────────┤
│  🐘 PostgreSQL      [Status]        │
│  ⚙️  wissal-bois-erp  [Status]      │
└─────────────────────────────────────┘
```

Clique sur **"wissal-bois-erp"** (le service principal)

### STEP 3: Voir les LOGS

Dans le service wissal-bois-erp, tu devrais voir:
```
┌─────────────────────────────────────┐
│  LOGS | Settings | Metrics          │
└─────────────────────────────────────┘
```

Clique sur **LOGS** → tu verras les messages de build

### STEP 4: Vérifier BUILD STATUS

Cherche une ligne comme:
```
🔴 Build failed: ...
ou
✅ Build successful
ou
Launching app...
ou
Application crashed
```

---

## Que faire selon le problème?

### Cas 1: "Build failed" ou erreur de syntaxe

**MESSAGE TYPIQUE**:
```
ERROR: Could not find a version that satisfies the requirement ...
ou
ModuleNotFoundError: No module named 'xxx'
ou
SyntaxError in build.sh
```

**SOLUTION**:
1. Note l'erreur EXACTE
2. Relancez l'agent avec le message complet
3. Je vais corriger le fichier (requirements.txt ou build.sh)

---

### Cas 2: "DATABASE_URL not found"

**MESSAGE TYPIQUE**:
```
django.core.exceptions.ImproperlyConfigured: 
DATABASE_URL setting missing
```

**SOLUTION**:
1. Railway → Settings → Variables
2. Vérifiez que **PostgreSQL est bien ajouté** comme service
3. DATABASE_URL doit s'auto-injecter
4. Si pas là: Supprimer et re-ajouter PostgreSQL

---

### Cas 3: "SECRET_KEY not found" ou env var missing

**MESSAGE TYPIQUE**:
```
KeyError: 'SECRET_KEY'
```

**SOLUTION**:
1. Railway → Your Project → Variables
2. Ajouter manuellement:
   ```
   DEBUG=False
   SECRET_KEY=your-very-long-random-string-here-MUST-BE-50-CHARS
   ALLOWED_HOSTS=your-app.up.railway.app
   ```

---

### Cas 4: "Procfile not found"

**MESSAGE TYPIQUE**:
```
Fatal: Procfile not found
```

**SOLUTION**:
1. Vérifiez GitHub repo: Procfile visible à la racine?
2. Si pas là: Upload Procfile depuis votre ordi
3. Railway va automatiquement redéployer

---

### Cas 5: Application started but then crashed

**MESSAGE TYPIQUE**:
```
Application crashed
Exit code: 1
```

**SOLUTION**: Cherche dans les logs le message d'erreur
- Si "port 8080 in use" → redéployer
- Si "migration error" → check build.sh
- Si "import error" → check requirements.txt
- Autre → relancez l'agent avec le log exact

---

## CHECKLIST DE DIAGNOSTIC

**OUI ou NON?**:

```
□ Compte Railway créé et loggé?
□ Repo GitHub public visible?
□ Procfile présent sur GitHub (à la racine)?
□ build.sh présent sur GitHub?
□ requirements.txt présent et complet?
□ PostgreSQL service ajouté dans Railway?
□ Variables d'env configurées dans Railway?
□ build.sh comporte: release: bash build.sh?
□ Procfile comporte: web: gunicorn erp.wsgi?
```

Si NON quelque part: C'est la cause!

---

## ACTION IMMÉDIATE

### Maintenant:
1. Va à: https://railway.app
2. Ouvre ton projet
3. Clique sur le service "wissal-bois-erp"
4. Clique sur "LOGS"
5. Copie le **DERNIER MESSAGE D'ERREUR ROUGE**
6. Reviens ici et dis-moi exactement quoi
7. Je vais corriger! 🔧

---

## EXEMPLES DE LOGS À CHERCHER

### ✅ BON (l'app démarre):
```
Launching...
Configuring Docker image...
Building Docker image...
Build Successful!
Starting deployment...
App listening on port 8080
✅ Application is running
```

### ❌ MAUVAIS (erreur):
```
Failed to build image
E: Unable to locate package python3-dev
ou
django.core.exceptions.ImproperlyConfigured
ou
ModuleNotFoundError: No module named 'pandas'
```

---

## SI C'EST TROP COMPLEXE

**Alternative rapide** (Fly.io):

Si Railway bloque trop:
1. Essaye Fly.io: https://fly.io
2. Plus simple pour Django
3. Instructions: FREE_HOSTING.md

Mais avant de s'avouer vaincu: **allez voir les logs Railway!**

---

## ➡️ NEXT STEP

1. Va à https://railway.app
2. Ouvre ton projet
3. Clique sur "wissal-bois-erp" service
4. Cherche l'erreur rouge dans LOGS
5. Copie-la et reviens me la montrer
6. Je fix! 🔨

Sois précis avec l'erreur → J'aurai la solution exacte!
