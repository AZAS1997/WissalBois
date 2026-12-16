from django.db import models


class Account(models.Model):
	class AccountType(models.TextChoices):
		CAPITAUX = 'capitaux', 'Classe 1 : Financement Permanent'
		ACTIF_IMMOBILISE = 'actif_immob', 'Classe 2 : Actif Immobilisé'
		ACTIF_CIRCULANT = 'actif_circ', 'Classe 3 : Actif Circulant (Stocks/Créances)'
		PASSIF_CIRCULANT = 'passif_circ', 'Classe 4 : Passif Circulant (Dettes Fournisseurs)'
		TRESORERIE = 'tresorerie', 'Classe 5 : Comptes de Trésorerie (Banque/Caisse)'
		CHARGES = 'charges', 'Classe 6 : Comptes de Charges'
		PRODUITS = 'produits', 'Classe 7 : Comptes de Produits'

	code = models.CharField(max_length=20, unique=True)
	name = models.CharField(max_length=200)
	account_type = models.CharField(max_length=30, choices=AccountType.choices, default=AccountType.TRESORERIE)

	def __str__(self):
		return f"{self.code} - {self.name}"


class JournalEntry(models.Model):
	date = models.DateField(auto_now_add=True)
	reference = models.CharField(max_length=100, blank=True)
	description = models.CharField(max_length=255, blank=True)

	def __str__(self):
		return f"JE-{self.id} · {self.reference or 'Sans Réf'}"


class JournalLine(models.Model):
	entry = models.ForeignKey(JournalEntry, on_delete=models.CASCADE, related_name='lines')
	account = models.ForeignKey(Account, on_delete=models.PROTECT)
	debit = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	credit = models.DecimalField(max_digits=12, decimal_places=2, default=0)

	def __str__(self):
		return f"{self.account.code} : D={self.debit} / C={self.credit}"


class VatDeductionEntry(models.Model):
	"""
	Relevé de déduction de TVA - Article 112 du Code Général des Impôts (Maroc).
	Modèle conforme au canevas officiel DGI (EDI-TVA / Réf : ADC080F-15E).
	"""
	order_num = models.PositiveIntegerField(verbose_name="Ordre (ORD)")
	fact_num = models.CharField(max_length=100, verbose_name="N° Facture (FACT_NUM)")
	designation = models.TextField(verbose_name="Désignation des biens et services (DESIGNATION)")
	montant_ht = models.DecimalField(max_digits=15, decimal_places=2, verbose_name="Montant HT (M_HT)")
	montant_tva = models.DecimalField(max_digits=15, decimal_places=2, verbose_name="Montant TVA (TVA)")
	montant_ttc = models.DecimalField(max_digits=15, decimal_places=2, verbose_name="Montant TTC (M_TTC)")
	if_fournisseur = models.CharField(max_length=50, blank=True, default='', verbose_name="Identifiant Fiscal (IF)")
	nom_fournisseur = models.CharField(max_length=255, verbose_name="Nom Fournisseur (LIB_FRSS)")
	ice_fournisseur = models.CharField(max_length=50, blank=True, default='', verbose_name="ICE Fournisseur (ICE_FRS)")
	taux = models.DecimalField(max_digits=5, decimal_places=2, default=20.00, verbose_name="Taux TVA (TAUX)")
	mode_paiement = models.CharField(max_length=100, default='Virement', verbose_name="Mode Paiement (MD_PAIE)")
	date_paiement = models.DateField(null=True, blank=True, verbose_name="Date Paiement (DATE_PAI)")
	date_facture = models.DateField(null=True, blank=True, verbose_name="Date Facture (DATE_FAC)")
	annee = models.PositiveIntegerField(default=2026, verbose_name="Année (ANNEE)")
	periode = models.PositiveIntegerField(default=1, verbose_name="Période (PERIODE)")
	regime = models.PositiveIntegerField(default=1, verbose_name="Régime (REGIME)")
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		verbose_name = "Relevé de Déduction TVA"
		verbose_name_plural = "Relevés de Déduction TVA"
		ordering = ['order_num', 'id']
		indexes = [
			models.Index(fields=['annee', 'periode'], name='vat_annee_periode_idx'),
			models.Index(fields=['fact_num'], name='vat_fact_num_idx'),
			models.Index(fields=['ice_fournisseur'], name='vat_ice_frs_idx'),
		]

	def __str__(self):
		return f"{self.order_num} · {self.fact_num} · {self.nom_fournisseur} ({self.montant_ttc} MAD)"

