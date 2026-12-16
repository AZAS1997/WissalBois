from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
	class Departments(models.TextChoices):
		DIRECTION = 'direction', 'Direction & Administration'
		PRODUCTION = 'production', 'Production & Ateliers'
		LOGISTIQUE = 'logistique', 'Logistique & Dépôts'
		ACHATS = 'achats', 'Achats & Approvisionnement'
		COMMERCIAL = 'commercial', 'Commercial & Ventes'
		COMPTABILITE = 'comptabilite', 'Comptabilité & Finance'
		RH = 'rh', 'Ressources Humaines'

	class Roles(models.TextChoices):
		ADMIN = 'admin', 'Administrateur'
		DIRECTION = 'direction', 'Direction'
		COMMERCIAL = 'commercial', 'Commercial'
		VENTE = 'vente', 'Vente'
		MAGASINIER = 'magasinier', 'Magasinier'
		OPERATEUR = 'operateur', 'Opérateur Magasinier'
		COMPTA = 'compta', 'Comptabilité'
		COMPTABLE = 'comptable', 'Comptable'
		RH = 'rh', 'HR (Chargé RH)'
		RESPONSABLE_RH = 'responsable_rh', 'Responsable RH'
		RESPONSABLE_SERVICE = 'responsable_service', 'Responsable de Service'
		ACHAT = 'achat', 'Achat'
		ASSISTANTE = 'assistante', 'Assistante'
		MANAGER = 'manager', 'Manager'

	ROLE_DEPARTMENT_MAP = {
		'admin': Departments.DIRECTION,
		'direction': Departments.DIRECTION,
		'responsable_service': Departments.PRODUCTION,
		'manager': Departments.LOGISTIQUE,
		'magasinier': Departments.LOGISTIQUE,
		'operateur': Departments.LOGISTIQUE,
		'achat': Departments.ACHATS,
		'commercial': Departments.COMMERCIAL,
		'vente': Departments.COMMERCIAL,
		'assistante': Departments.COMMERCIAL,
		'compta': Departments.COMPTABILITE,
		'comptable': Departments.COMPTABILITE,
		'rh': Departments.RH,
		'responsable_rh': Departments.RH,
	}

	department = models.CharField(
		max_length=30,
		choices=Departments.choices,
		default=Departments.LOGISTIQUE,
	)
	role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.OPERATEUR)
	phone = models.CharField(max_length=30, blank=True)

	def save(self, *args, **kwargs):
		# Synchronise automatiquement le département lors de la création si non spécifié explicitement
		if self._state.adding and self.department == self.Departments.LOGISTIQUE:
			mapped_dept = self.ROLE_DEPARTMENT_MAP.get(self.role)
			if mapped_dept:
				self.department = mapped_dept
		super().save(*args, **kwargs)

	def is_admin(self):
		return self.role in [self.Roles.ADMIN, self.Roles.DIRECTION] or self.is_superuser
