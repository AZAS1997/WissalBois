# INSTRUCTIONS POUR REQUIREMENTS

## Situation actuelle:

Vous avez 2 fichiers requirements:

### 1. requirements.txt (ORIGINAL)
```
- Django
- PostgreSQL (psycopg2-binary)
- Redis
- Toutes les autres dépendances
```

### 2. requirements_pythonanywhere.txt (OPTIMAL)
```
- Pas de psycopg2 (utilise SQLite)
- Pas de redis (Celery en mode eager)
- Tout le reste idem
```

---

## ✅ RECOMMANDATION:

Pour **PythonAnywhere gratuit**, utiliser:
```bash
pip install -r requirements_pythonanywhere.txt
```

---

## 🔄 SI VOUS UPGRADER PYTHONANYWHERE:

Si vous payez pour PostgreSQL sur PythonAnywhere:
1. Copier requirements.txt en requirements_postgresql.txt
2. Modifier settings.py pour utiliser PostgreSQL
3. Installer: pip install -r requirements_postgresql.txt

---

## 📝 INSTRUCTION DE DÉPLOIEMENT:

Dans le guide PythonAnywhere, utiliser:
```bash
pip install -r requirements_pythonanywhere.txt
```

ET NON pas `pip install -r requirements.txt`

Cela évite d'essayer d'installer psycopg2 et redis inutilement.

---

## ⚠️ IMPORTANT:

Les 2 fichiers sont gardés:
- requirements.txt = version complète (PostgreSQL + Redis)
- requirements_pythonanywhere.txt = version simplifiée (SQLite)

Vous choisissez lequel installer basé sur votre environnement.
