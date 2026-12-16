# 🔗 Votre ERP accessible par lien

Après avoir suivi [LIVE_IN_2_HOURS.md](./LIVE_IN_2_HOURS.md), voici comment accéder au projet:

---

## 🌐 Points d'accès

### 1️⃣ Frontend (ce que les utilisateurs voient)
```
https://votre-app-name.netlify.app
```

**Ici les utilisateurs:**
- ✅ Voient la page public
- ✅ Se connectent
- ✅ Utilisent tous les modules ERP
- ✅ Gèrent ventes, achats, stock, RH, etc.

---

### 2️⃣ Admin Django (gestion backend)
```
https://votre-projet.up.railway.app/admin/
```

**Ici vous (admin):**
- ✅ Gérez les utilisateurs
- ✅ Configurez les données
- ✅ Voyez les logs
- ✅ Gérez la base de données

**Comptes de test:**
```
username: admin
password: admin1234

username: comptable
password: compta1234

username: assistante
password: assist1234
```

---

### 3️⃣ API Backend (pour les devs)
```
https://votre-projet.up.railway.app/api/
```

**Endpoints disponibles:**
- `/api/` - Liste tous les endpoints
- `/api/partners/` - Clients/Fournisseurs
- `/api/products/` - Produits
- `/api/sales/` - Commandes ventes
- `/api/purchases/` - Commandes achats
- `/api/inventory/` - Mouvements stock
- `/api/employees/` - Employés HR
- `/api/accounts/` - Comptabilité

---

## 📋 Checklist d'accès

Après le déploiement, tester:

- [ ] Accéder → `https://votre-app.netlify.app`
  - Page charge ✅
  - Logo visible ✅
  - Design responsive ✅

- [ ] Accéder → `https://votre-app.netlify.app/admin/`
  - Voir formulaire login ✅
  - Se connecter avec admin/admin1234 ✅

- [ ] Accéder → `https://votre-projet.up.railway.app/admin/`
  - Page Django admin charge ✅
  - Voir les utilisateurs ✅

- [ ] Tester API endpoint → `https://votre-projet.up.railway.app/api/`
  - Respond 200 OK ✅
  - Voir JSON ✅

---

## 🎯 Utiliser le projet

### Pour les utilisateurs finaux:

**Ouvrir dans le navigateur:**
```
https://votre-app.netlify.app
```

**Se connecter avec:**
- Email: admin@example.com
- Password: admin1234

**Puis utiliser:**
- Dashboard - KPIs
- Ventes - Créer commandes
- Achats - Gérer fournisseurs
- Stock - Mouvements
- RH - Employés
- Comptabilité - Journaux

---

### Pour l'admin/IT:

**Accéder au dashboard admin:**
```
https://votre-projet.up.railway.app/admin/
```

**Gérer:**
- Utilisateurs
- Permissions
- Données
- Backups
- Logs

---

## 📊 Partager les accès

### Email à envoyer aux utilisateurs:

```
Sujet: Votre ERP Wissal Bois est maintenant en ligne!

Bonjour,

Votre système ERP est maintenant accessible!

Cliquez ici pour accéder:
👉 https://votre-app.netlify.app

Identifiant: admin
Mot de passe: admin1234

Vous pouvez changer votre mot de passe après la première connexion.

Questions? Contactez l'IT.

Cordialement,
IT Team
```

---

## 🔐 Sécurité

### URLs sont sécurisées:
- ✅ HTTPS activé (Netlify + Railway)
- ✅ SSL certificates auto (gratuit)
- ✅ Pas de contenu en plain text
- ✅ Authentification JWT sécurisée

### Données en sécurité:
- ✅ PostgreSQL chiffré (Railway)
- ✅ Backups automatiques
- ✅ Pas de mots de passe en plain text
- ✅ Permissions par rôle

---

## 📈 Performance

### Frontend (Netlify CDN):
- ⚡ Fast (CDN global)
- ✅ Minifié
- ✅ Compressé
- ✅ Cachéd

### Backend (Railway):
- ⚡ Gunicorn workers
- ✅ Connection pooling
- ✅ Auto-scaling possible
- ✅ 99.9% uptime

---

## 🚀 Prochaines étapes

### Court terme (semaine 1):
- [ ] Inviter tous les utilisateurs
- [ ] Tester tous les modules
- [ ] Créer les données réelles
- [ ] Former l'équipe

### Moyen terme (mois 1-3):
- [ ] Importer vraies données
- [ ] Configurer email
- [ ] Reports/Analytics
- [ ] Intégrations tierces

### Long terme (après 3 mois):
- [ ] Mobile app
- [ ] API publique
- [ ] Automations
- [ ] Advanced analytics

---

## 📞 Support

### En cas d'erreur:

**1. Vérifier les logs:**
```
Railway Dashboard → Logs
Netlify Dashboard → Logs
```

**2. Problèmes courants:**
- CORS error → Vérifier domaines
- 500 error → Regarder logs backend
- Page blanche → Hard refresh (Ctrl+Shift+Del)
- API timeout → Peut prendre 1min au démarrage

**3. Redéployer en cas de problème:**
```
Railway: Auto-redeploy quand vous pushez du code
Netlify: Idem
```

---

## 🎊 Vous avez réussi!

Votre ERP est maintenant:
- ✅ En ligne
- ✅ Accessible par lien
- ✅ Prêt à être utilisé
- ✅ Gratuit

**Les URLs pour partager:**
```
https://votre-app.netlify.app        ← Utilisateurs
https://votre-projet.up.railway.app  ← Admin/API
```

Profitez! 🚀🎉
