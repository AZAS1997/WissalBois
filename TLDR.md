# ⚡ TL;DR - WISSALBOIS (Très court)

## ✅ État actuel

```
✓ Code prêt
✓ Config prêt  
✓ Docs prêtes
✓ GitHub repo vide attendant le code
```

---

## 🚀 À faire (40 min)

### STEP 1: GitHub (5 min)
```
https://github.com/AZAS1997/WissalBois
→ Click "Add file" → "Upload files"
→ Drag & drop tous les dossiers
→ Commit!
```

### STEP 2: PythonAnywhere (20 min)
```
https://www.pythonanywhere.com
→ Sign up gratuit
→ Create Web App Django
→ git clone https://github.com/AZAS1997/WissalBois.git mysite
→ pip install -r requirements_pythonanywhere.txt
→ python manage.py migrate
→ python manage.py createsuperuser
→ Configure WSGI (voir guide)
→ Reload
→ Test: https://USERNAME.pythonanywhere.com/api/
```

### STEP 3: Netlify (10 min)
```
https://www.netlify.com
→ Sign up avec GitHub
→ Connecter repo WissalBois
→ Build: frontend/
→ Publish: dist/
→ VITE_API_URL = https://USERNAME.pythonanywhere.com
→ Deploy
→ Test: https://your-site.netlify.app
```

---

## 🎁 Résultat

```
Backend API:    https://USERNAME.pythonanywhere.com/api/
Admin:          https://USERNAME.pythonanywhere.com/admin/
Frontend:       https://your-site.netlify.app/
```

---

## 📚 Guides

Lisez par ordre:
1. **ACTION_IMMEDIATE.md** ← 5 min, super utile
2. **UPLOAD_GITHUB_WISSALBOIS.md** ← comment uploader
3. **PYTHONANYWHERE_DEPLOY_COMPLET.md** ← très détaillé
4. **NETLIFY_FRONTEND_SETUP.md** ← frontend

---

## ⚠️ Important

```
❌ NE PAS uploader .env
❌ NE PAS uploader node_modules/
❌ NE PAS uploader __pycache__/

✅ Générer SECRET_KEY unique
✅ DEBUG=False
✅ Mots de passe forts
```

---

## 🔗 Links

- Repo: https://github.com/AZAS1997/WissalBois
- PythonAnywhere: https://www.pythonanywhere.com
- Netlify: https://www.netlify.com

---

**C'est parti!** 🚀
