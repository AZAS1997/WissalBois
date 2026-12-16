from django.conf import settings
from django.db import models

from partners.models import Supplier


class Warehouse(models.Model):
	name = models.CharField(max_length=120)
	location = models.CharField(max_length=200, blank=True)

	def __str__(self):
		return self.name


class Product(models.Model):
	sku = models.CharField(max_length=50, unique=True, db_index=True)
	name = models.CharField(max_length=200, db_index=True)
	unit = models.CharField(max_length=50, default='m3')
	unit_price = models.DecimalField(max_digits=12, decimal_places=2, default=0, db_index=True)
	supplier = models.ForeignKey(Supplier, on_delete=models.SET_NULL, null=True, blank=True)

	class Meta:
		ordering = ['-id']
		indexes = [
			models.Index(fields=['name'], name='inv_product_name_idx'),
			models.Index(fields=['sku'], name='inv_product_sku_idx'),
			models.Index(fields=['unit_price'], name='inv_product_price_idx'),
			models.Index(fields=['sku', 'name'], name='inv_product_sku_name_idx'),
		]

	def __str__(self):
		return f"{self.sku} - {self.name}"


class WarehouseStock(models.Model):
	warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name='stocks')
	product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='warehouse_stocks')
	quantity = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		unique_together = ('warehouse', 'product')
		ordering = ['warehouse', 'product']
		verbose_name = 'Stock par Entrepôt'
		verbose_name_plural = 'Stocks par Entrepôts'

	def __str__(self):
		return f"{self.warehouse.name} - {self.product.name}: {self.quantity} {self.product.unit}"

	@classmethod
	def compute_ledger_quantity(cls, warehouse_id, product_id):
		"""Calcule le stock théorique déterministe à partir de l'historique des mouvements."""
		from decimal import Decimal
		qty = Decimal('0.00')
		movements = (
			StockMovement.objects
			.filter(warehouse_id=warehouse_id, product_id=product_id)
			.order_by('created_at', 'id')
		)
		for m in movements:
			if m.movement_type == StockMovement.MovementType.ADJUST:
				if m.status == StockMovement.MovementStatus.VALIDATED and m.quantity is not None:
					qty = Decimal(str(m.quantity))
			else:
				qty += m.stock_effect()
		return qty

	@classmethod
	def recalculate_from_movements(cls, warehouse_id=None, product_id=None):
		"""Recalcule et synchronise WarehouseStock depuis le grand-livre des mouvements."""
		from decimal import Decimal
		from django.db import transaction
		from django.core.exceptions import ValidationError

		with transaction.atomic():
			mov_qs = StockMovement.objects.all()
			ws_qs = cls.objects.all()
			if warehouse_id is not None:
				mov_qs = mov_qs.filter(warehouse_id=warehouse_id)
				ws_qs = ws_qs.filter(warehouse_id=warehouse_id)
			if product_id is not None:
				mov_qs = mov_qs.filter(product_id=product_id)
				ws_qs = ws_qs.filter(product_id=product_id)

			keys = sorted(
				set(mov_qs.values_list('warehouse_id', 'product_id'))
				| set(ws_qs.values_list('warehouse_id', 'product_id'))
			)
			results = []
			for wh_id, prod_id in keys:
				expected = cls.compute_ledger_quantity(wh_id, prod_id)
				if expected < Decimal('0.00'):
					raise ValidationError(
						f"Solde incohérent négatif ({expected}) détecté pour entrepôt={wh_id}, produit={prod_id}."
					)
				ws, _ = cls.objects.select_for_update().get_or_create(
					warehouse_id=wh_id,
					product_id=prod_id,
					defaults={'quantity': Decimal('0.00')}
				)
				old_qty = ws.quantity
				if old_qty != expected:
					ws.quantity = expected
					ws.save(update_fields=['quantity', 'updated_at'])
				results.append((wh_id, prod_id, old_qty, expected))
			return results


class StockMovementQuerySet(models.QuerySet):
	def delete(self):
		from decimal import Decimal
		from collections import defaultdict
		from django.db import transaction
		from django.core.exceptions import ValidationError

		with transaction.atomic():
			movements = list(self.select_for_update().select_related('warehouse', 'product'))
			if movements:
				deltas = defaultdict(Decimal)
				labels = {}
				for m in movements:
					eff = m.stock_effect()
					if eff != Decimal('0.00'):
						key = (m.warehouse_id, m.product_id)
						deltas[key] -= eff
						labels[key] = (m.warehouse.name, m.product.name, m.product.unit)
				for (wh_id, prod_id), delta in sorted(deltas.items()):
					if delta == Decimal('0.00'):
						continue
					stock = WarehouseStock.objects.select_for_update().filter(
						warehouse_id=wh_id,
						product_id=prod_id,
					).first()
					if stock:
						resulting = stock.quantity + delta
						if resulting < Decimal('0.00'):
							wh_name, prod_name, prod_unit = labels[(wh_id, prod_id)]
							raise ValidationError(
								f"Impossible de supprimer ce(s) mouvement(s) : le stock disponible de '{prod_name}' dans '{wh_name}' deviendrait négatif ({resulting} {prod_unit})."
							)
						stock.quantity = resulting
						stock.save(update_fields=['quantity', 'updated_at'])
			return super().delete()


class StockMovement(models.Model):
	class MovementType(models.TextChoices):
		IN = 'IN', 'Entrée'
		OUT = 'OUT', 'Sortie'
		ADJUST = 'ADJUST', 'Ajustement'

	class MovementStatus(models.TextChoices):
		PENDING = 'PENDING', 'En attente de validation Achats'
		VALIDATED = 'VALIDATED', 'Validé par les Achats'
		REJECTED = 'REJECTED', 'Rejeté / Non conforme'

	product = models.ForeignKey(Product, on_delete=models.CASCADE)
	warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE)
	movement_type = models.CharField(max_length=10, choices=MovementType.choices)
	quantity = models.DecimalField(max_digits=12, decimal_places=2)
	note = models.CharField(max_length=255, blank=True)
	status = models.CharField(
		max_length=20,
		choices=MovementStatus.choices,
		default=MovementStatus.PENDING,
		db_index=True
	)
	status_note = models.CharField(max_length=255, blank=True)
	validated_by = models.ForeignKey(
		settings.AUTH_USER_MODEL,
		on_delete=models.SET_NULL,
		null=True,
		blank=True,
		related_name='validated_stock_movements'
	)
	validated_at = models.DateTimeField(null=True, blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	objects = StockMovementQuerySet.as_manager()

	def __str__(self):
		return f"{self.movement_type} {self.quantity} {self.product.sku} @ {self.warehouse.name} [{self.status}]"

	def stock_effect(self):
		"""Contribution signée de ce mouvement au stock disponible (WarehouseStock.quantity)."""
		from decimal import Decimal
		if self.quantity is None or self.status == self.MovementStatus.REJECTED:
			return Decimal('0.00')
		qty = Decimal(str(self.quantity))
		if self.movement_type == self.MovementType.IN:
			return qty if self.status == self.MovementStatus.VALIDATED else Decimal('0.00')
		if self.movement_type == self.MovementType.OUT:
			return -qty
		return Decimal('0.00')

	@classmethod
	def pending_in_for(cls, warehouse_id, product_id):
		"""Quantité totale des réceptions (IN) en attente de validation Achats pour ce dépôt/produit."""
		from decimal import Decimal
		from django.db.models import Sum
		agg = cls.objects.filter(
			warehouse_id=warehouse_id,
			product_id=product_id,
			movement_type=cls.MovementType.IN,
			status=cls.MovementStatus.PENDING,
		).aggregate(total=Sum('quantity'))
		return agg['total'] or Decimal('0.00')

	def clean(self):
		from decimal import Decimal
		from django.core.exceptions import ValidationError
		super().clean()
		if self.quantity is not None:
			qty = Decimal(str(self.quantity))
			if self.movement_type == self.MovementType.ADJUST:
				if qty < Decimal('0'):
					raise ValidationError("La quantité d'ajustement ne peut pas être négative.")
			elif qty <= Decimal('0'):
				raise ValidationError("La quantité du mouvement doit être strictement supérieure à zéro.")

		if self.warehouse_id and self.product_id and self.quantity is not None and self.movement_type != self.MovementType.ADJUST:
			old_effect = Decimal('0.00')
			old_key = None
			if self.pk is not None:
				old_obj = StockMovement.objects.filter(pk=self.pk).first()
				if old_obj:
					old_key = (old_obj.warehouse_id, old_obj.product_id)
					old_effect = old_obj.stock_effect()
			new_key = (self.warehouse_id, self.product_id)
			new_effect = self.stock_effect()
			if old_key is None or old_key == new_key:
				delta = new_effect - old_effect
				if delta < Decimal('0.00'):
					stock = WarehouseStock.objects.filter(warehouse_id=self.warehouse_id, product_id=self.product_id).first()
					available = stock.quantity if stock else Decimal('0.00')
					if available + delta < Decimal('0.00'):
						raise ValidationError(
							f"Stock insuffisant dans l'entrepôt '{self.warehouse.name}' pour le produit '{self.product.name}'. "
							f"Stock disponible : {available} {self.product.unit}, quantité requise : {abs(delta)} {self.product.unit}."
						)
			else:
				if old_effect > Decimal('0.00'):
					old_stock = WarehouseStock.objects.filter(warehouse_id=old_key[0], product_id=old_key[1]).first()
					old_avail = old_stock.quantity if old_stock else Decimal('0.00')
					if old_avail - old_effect < Decimal('0.00'):
						raise ValidationError("Impossible de déplacer cette entrée : le stock a déjà été consommé.")
				if new_effect < Decimal('0.00'):
					new_stock = WarehouseStock.objects.filter(warehouse_id=self.warehouse_id, product_id=self.product_id).first()
					new_avail = new_stock.quantity if new_stock else Decimal('0.00')
					if new_avail + new_effect < Decimal('0.00'):
						raise ValidationError(
							f"Stock insuffisant dans l'entrepôt '{self.warehouse.name}' pour le produit '{self.product.name}'. "
							f"Stock disponible : {new_avail} {self.product.unit}, quantité requise : {abs(new_effect)} {self.product.unit}."
						)

	def save(self, *args, **kwargs):
		from decimal import Decimal
		from django.db import transaction
		from django.core.exceptions import ValidationError

		with transaction.atomic():
			old_obj = None
			if self.pk is not None:
				old_obj = StockMovement.objects.select_for_update().select_related('warehouse', 'product').filter(pk=self.pk).first()

			self.full_clean()

			if self.movement_type == self.MovementType.ADJUST:
				super().save(*args, **kwargs)
				stock, _ = WarehouseStock.objects.select_for_update().get_or_create(
					warehouse_id=self.warehouse_id,
					product_id=self.product_id,
					defaults={'quantity': Decimal('0.00')}
				)
				if self.status == self.MovementStatus.VALIDATED:
					stock.quantity = Decimal(str(self.quantity))
					stock.save(update_fields=['quantity', 'updated_at'])
				return

			old_key = (old_obj.warehouse_id, old_obj.product_id) if old_obj else None
			old_effect = old_obj.stock_effect() if old_obj else Decimal('0.00')
			new_key = (self.warehouse_id, self.product_id)
			new_effect = self.stock_effect()

			if old_key is None or old_key == new_key:
				stock, _ = WarehouseStock.objects.select_for_update().get_or_create(
					warehouse_id=self.warehouse_id,
					product_id=self.product_id,
					defaults={'quantity': Decimal('0.00')}
				)
				delta = new_effect - old_effect
				resulting = stock.quantity + delta
				if resulting < Decimal('0.00'):
					raise ValidationError(
						f"Stock insuffisant dans l'entrepôt '{self.warehouse.name}' pour le produit '{self.product.name}'. "
						f"Stock disponible : {stock.quantity} {self.product.unit}, quantité requise : {abs(delta)} {self.product.unit}."
					)
				super().save(*args, **kwargs)
				if delta != Decimal('0.00'):
					stock.quantity = resulting
					stock.save(update_fields=['quantity', 'updated_at'])
			else:
				locked_stocks = {}
				for wh_id, prod_id in sorted([old_key, new_key]):
					ws, _ = WarehouseStock.objects.select_for_update().get_or_create(
						warehouse_id=wh_id,
						product_id=prod_id,
						defaults={'quantity': Decimal('0.00')}
					)
					locked_stocks[(wh_id, prod_id)] = ws

				old_stock = locked_stocks[old_key]
				new_stock = locked_stocks[new_key]
				old_resulting = old_stock.quantity - old_effect
				new_resulting = new_stock.quantity + new_effect

				if old_resulting < Decimal('0.00'):
					raise ValidationError(
						f"Impossible de modifier l'entrepôt/produit : le stock de '{old_obj.warehouse.name}' pour '{old_obj.product.name}' deviendrait négatif ({old_resulting} {old_obj.product.unit})."
					)
				if new_resulting < Decimal('0.00'):
					raise ValidationError(
						f"Stock insuffisant dans l'entrepôt '{self.warehouse.name}' pour le produit '{self.product.name}'. "
						f"Stock disponible : {new_stock.quantity} {self.product.unit}, quantité requise : {abs(new_effect)} {self.product.unit}."
					)
				super().save(*args, **kwargs)
				if old_effect != Decimal('0.00'):
					old_stock.quantity = old_resulting
					old_stock.save(update_fields=['quantity', 'updated_at'])
				if new_effect != Decimal('0.00'):
					new_stock.quantity = new_resulting
					new_stock.save(update_fields=['quantity', 'updated_at'])

	def delete(self, *args, **kwargs):
		from decimal import Decimal
		from django.db import transaction
		from django.core.exceptions import ValidationError

		with transaction.atomic():
			eff = self.stock_effect()
			if eff != Decimal('0.00'):
				stock = WarehouseStock.objects.select_for_update().filter(
					warehouse_id=self.warehouse_id,
					product_id=self.product_id,
				).first()
				if stock:
					resulting = stock.quantity - eff
					if resulting < Decimal('0.00'):
						raise ValidationError(
							f"Impossible de supprimer ce mouvement : le stock de '{self.warehouse.name}' pour '{self.product.name}' deviendrait négatif ({resulting} {self.product.unit})."
						)
					stock.quantity = resulting
					stock.save(update_fields=['quantity', 'updated_at'])
			return super().delete(*args, **kwargs)
