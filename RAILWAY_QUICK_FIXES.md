# ⚡ FIXES RAPIDES - Erreurs Railway courantes

## AVANT TOUT

Vérifier la checklist de base:

```
□ Procfile OK?              Voir: ls Procfile
□ build.sh OK?              Voir: ls build.sh  
□ requirements.txt OK?      Voir: ls requirements.txt
□ runtime.txt OK?           Voir: ls runtime.txt
□ .gitignore OK?            N'a pas .env uploadé
□ PostgreSQL service?       Railway: "+ Add PostgreSQL"
□ Env vars set?             Railway: "Variables" section
□ GitHub public?            repo visible sans login?
```

Si tout est LÀ → on regarde les LOGS Railway

---

## FIX #1: Build failed - Missing file

**ERREUR**: `Procfile not found` ou `build.sh not found`

**CAUSE**: File n'est pas sur GitHub

**FIX**:
1. GitHub repo page
2. Vérifiez: você voyez Procfile, build.sh, requirements.txt?
3. Si NON → "Add file" → upload depuis votre ordi
4. Railway va auto-rebuild en voyant le nouveau commit

---

## FIX #2: Build failed - Missing Python package

**ERREUR**: 
```
ModuleNotFoundError: No module named 'xyz'
ou
E: Unable to locate package python3-dev
```

**CAUSE**: Package manquant dans requirements.txt

**FIX**:
1. Local: `pip freeze > requirements.txt`
2. Verify requirements.txt has the package
3. Git push (ou GitHub web upload)
4. Railway auto-rebuild

Ou relancez l'agent avec le package et je l'ajoute!

---

## FIX #3: Runtime.txt wrong

**ERREUR**:
```
python-3.12.7 not found
ou
No such language/version
```

**CAUSE**: Mauvaise version Python dans runtime.txt

**FIX**:
Check runtime.txt contains:
```
python-3.12.7
```

Si différent, corrigez!

---

## FIX #4: DATABASE_URL not found

**ERREUR**:
```
django.core.exceptions.ImproperlyConfigured: 
DATABASE_URL setting missing
```

**CAUSE**: PostgreSQL pas ajouté comme service

**FIX**:
1. Railway dashboard → Your Project
2. Click "+ Add" → Select "PostgreSQL"
3. Wait 2-3 min
4. DATABASE_URL auto-injects
5. Railway auto-redeploys

Si toujours pas: Supprimez PostgreSQL et re-ajoutez.

---

## FIX #5: SECRET_KEY missing

**ERREUR**:
```
KeyError: 'SECRET_KEY'
ou
SECRET_KEY not provided
```

**CAUSE**: Env var not set

**FIX**:
1. Railway → Your Project → Variables
2. Add:
   ```
   SECRET_KEY=abc123def456...ghi789jkl012mno345pqr678stu901vwx234yz
   ```
3. MUST be 50+ chars (random)
4. Save + Railway auto-redeploys

---

## FIX #6: ALLOWED_HOSTS not configured

**ERREUR**:
```
DisallowedHost at /admin/
ou
Invalid HTTP_HOST header
```

**CAUSE**: ALLOWED_HOSTS doesn't include Railway domain

**FIX**:
1. Railway → Your Project → Variables
2. Check ALLOWED_HOSTS = `your-app.up.railway.app`
3. Must match your actual Railway domain!
4. Save + Redeploy

---

## FIX #7: Build script fails

**ERREUR**:
```
/bin/bash: build.sh: Permission denied
ou
Syntax error in build.sh
```

**CAUSE**: build.sh has bad syntax

**FIX**:
Check your build.sh EXACTLY:
```bash
#!/bin/bash
set -o errexit

pip install -r requirements.txt

cd frontend
npm install
npm run build
cd ..

python manage.py collectstatic --noinput
python manage.py migrate
python manage.py createsuperuser --username admin --email admin@test.com --noinput || true

echo "Build complete!"
```

If different → fix it locally, then upload to GitHub.

---

## FIX #8: Procfile syntax error

**ERREUR**:
```
Invalid Procfile
ou
Release command failed
```

**CAUSE**: Procfile has wrong syntax

**FIX**:
Your Procfile EXACTLY:
```
release: bash build.sh
web: gunicorn erp.wsgi
```

That's IT! No extra spaces, no extras.

---

## FIX #9: Application crashed after starting

**ERREUR**:
```
Application crashed
Exit code: 1
```

**CAUSE**: App started but then failed during runtime

**FIX**:
Check logs for the actual error:
- If "ModuleNotFoundError" → requirements.txt fix
- If "django.db.utils.OperationalError" → DATABASE_URL fix
- If "DisallowedHost" → ALLOWED_HOSTS fix
- If "settings module not found" → Procfile fix

---

## FIX #10: Port already in use

**ERREUR**:
```
Address already in use
ou
[Errno 48] Address in use
```

**CAUSE**: Port 8080 blocked (rare)

**FIX**:
1. Railway → Settings → Restart deployment
2. Or: Trigger new deploy by pushing to GitHub
3. Railway restarts fresh container

---

## CUSTOM DIAGNOSTIC

### If error is NOT above:

1. Read the FULL error message in Railway logs
2. Search the error online
3. Or relancez l'agent with:
   - The exact error message
   - The file causing it
   - I'll fix it immediately!

---

## DEPLOY STATUS MEANINGS

```
🟡 Deploying  → Wait, it's building
🟢 Running    → App is UP! 🎉
🔴 Failed     → Build or runtime error
⚫ Inactive    → You stopped it
🟠 Building   → Docker image creation
```

If 🔴 Red → Go to Logs, find error, apply fix above.

---

## QUICK FIX CHECKLIST

```
□ Procfile syntax 100% correct?
□ build.sh syntax 100% correct?
□ requirements.txt has ALL packages?
□ runtime.txt = python-3.12.7?
□ PostgreSQL service added?
□ SECRET_KEY env var set (50+ chars)?
□ ALLOWED_HOSTS = your-app.up.railway.app?
□ DATABASE_URL auto-injected?
□ No .env, node_modules, .vs/ on GitHub?
```

Check ALL above → Build should work!

---

## IF STILL STUCK

Give me:
1. Your exact error from Railway logs
2. Which step you're on
3. YOUR Railway app URL
4. I'll fix it in under 5 min!

**Don't give up! We got this!** 💪
