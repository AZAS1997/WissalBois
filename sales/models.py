from decimal import Decimal

from django.db import models
from django.utils import timezone

from partners.models import Customer
from inventory.models import Product, Warehouse


class Quote(models.Model):
	class Status(models.TextChoices):
		DRAFT = 'brouillon', 'Brouillon'
		SENT = 'envoye', 'Envoyé au client'
		ACCEPTED = 'accepte', 'Accepté'
		REFUSED = 'refuse', 'Refusé'
		CONVERTED = 'converti', 'Converti en Bon de Commande'

	quote_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
	customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='quotes', null=True, blank=True)
	customer_name = models.CharField(max_length=150, blank=True)
	customer_address = models.CharField(max_length=255, blank=True)
	customer_ice = models.CharField(max_length=50, blank=True)
	payment_condition = models.CharField(max_length=100, default='Condition de paiment 90 JOURS', blank=True)
	items_detail = models.JSONField(default=list, blank=True)
	date = models.DateField(default=timezone.localdate)
	validity_date = models.DateField(null=True, blank=True)
	status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
	vat_rate = models.DecimalField(max_digits=5, decimal_places=2, default=20)
	total_ht = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	vat_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	total_ttc = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	notes = models.TextField(blank=True)
	scanned_file = models.FileField(upload_to='sales/quotes/', blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	def save(self, *args, **kwargs):
		if not self.quote_number:
			self.quote_number = f'DEV-{timezone.localdate():%Y%m%d}-{Quote.objects.count() + 1:04d}'
		super().save(*args, **kwargs)

	def __str__(self):
		return self.quote_number or f"DEV-{self.id}"


class QuoteLine(models.Model):
	quote = models.ForeignKey(Quote, on_delete=models.CASCADE, related_name='lines')
	product = models.ForeignKey(Product, on_delete=models.PROTECT)
	quantity = models.DecimalField(max_digits=12, decimal_places=2, default=1)
	unit_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)

	def line_total(self):
		return self.quantity * self.unit_price


class SalesOrder(models.Model):
	customer = models.ForeignKey(Customer, on_delete=models.PROTECT, null=True, blank=True)
	customer_name = models.CharField(max_length=150, blank=True)
	customer_address = models.CharField(max_length=255, blank=True)
	customer_ice = models.CharField(max_length=50, blank=True)
	payment_condition = models.CharField(max_length=100, default='Condition de paiment 90 JOURS', blank=True)
	items_detail = models.JSONField(default=list, blank=True)
	created_at = models.DateTimeField(auto_now_add=True)
	order_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
	order_date = models.DateField(default=timezone.localdate)
	status = models.CharField(max_length=20, default='brouillon')
	vat_enabled = models.BooleanField(default=True)
	vat_rate = models.DecimalField(max_digits=5, decimal_places=2, default=20)
	total_ht = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	vat_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	scanned_file = models.FileField(upload_to='sales/orders/', blank=True)

	def save(self, *args, **kwargs):
		if not self.order_number:
			self.order_number = f'BC-{timezone.localdate():%Y%m%d}-{SalesOrder.objects.count() + 1:04d}'
		super().save(*args, **kwargs)

	def recalculate_totals(self, save=True):
		self.total_ht = sum((line.line_total() for line in self.lines.all()), Decimal('0'))
		self.vat_amount = (self.total_ht * self.vat_rate / Decimal('100')) if self.vat_enabled else Decimal('0')
		self.total = self.total_ht + self.vat_amount
		if save:
			self.save(update_fields=['total_ht', 'vat_amount', 'total'])

	@property
	def total_ttc(self):
		return self.total

	def __str__(self):
		return self.order_number or f"BC-{self.id} · {self.customer.name}"


class SalesOrderLine(models.Model):
	order = models.ForeignKey(SalesOrder, on_delete=models.CASCADE, related_name='lines')
	product = models.ForeignKey(Product, on_delete=models.PROTECT)
	quantity = models.DecimalField(max_digits=12, decimal_places=2)
	unit_price = models.DecimalField(max_digits=12, decimal_places=2)

	def line_total(self):
		return self.quantity * self.unit_price


class DeliveryNote(models.Model):
	order = models.ForeignKey(SalesOrder, on_delete=models.PROTECT, null=True, blank=True)
	warehouse = models.ForeignKey(Warehouse, on_delete=models.SET_NULL, null=True, blank=True, related_name='delivery_notes')
	warehouse_name = models.CharField(max_length=150, blank=True)
	delivery_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
	customer_name = models.CharField(max_length=150, blank=True)
	customer_address = models.CharField(max_length=255, blank=True)
	customer_ice = models.CharField(max_length=50, blank=True)
	destination = models.CharField(max_length=255, blank=True)
	order_ref = models.CharField(max_length=100, blank=True)
	items_detail = models.JSONField(default=list, blank=True)
	issue_date = models.DateField(default=timezone.localdate)
	status = models.CharField(max_length=20, default='en_preparation')
	total_ht = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	vat_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	notes = models.TextField(blank=True)
	scanned_file = models.FileField(upload_to='sales/delivery/', blank=True)

	def save(self, *args, **kwargs):
		if not self.delivery_number:
			self.delivery_number = f'BL-{timezone.localdate():%Y%m%d}-{DeliveryNote.objects.count() + 1:04d}'
		super().save(*args, **kwargs)

	def __str__(self):
		return self.delivery_number or f"BL-{self.id}"


class Invoice(models.Model):
	order = models.ForeignKey(SalesOrder, on_delete=models.PROTECT, null=True, blank=True)
	delivery_note = models.ForeignKey(DeliveryNote, on_delete=models.PROTECT, null=True, blank=True)
	customer_name = models.CharField(max_length=150, blank=True)
	customer_address = models.CharField(max_length=255, blank=True)
	customer_ice = models.CharField(max_length=50, blank=True)
	bl_ref = models.CharField(max_length=255, blank=True)
	order_ref = models.CharField(max_length=100, blank=True)
	payment_condition = models.CharField(max_length=100, default='Condition de paiment 90 JOURS', blank=True)
	items_detail = models.JSONField(default=list, blank=True)
	invoice_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
	issue_date = models.DateField(default=timezone.localdate)
	vat_enabled = models.BooleanField(default=True)
	vat_rate = models.DecimalField(max_digits=5, decimal_places=2, default=20)
	total_ht = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	vat_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	is_paid = models.BooleanField(default=False)
	is_imported = models.BooleanField(default=False)
	scanned_file = models.FileField(upload_to='sales/invoices/', blank=True)

	def save(self, *args, **kwargs):
		if not self.invoice_number:
			self.invoice_number = f'FAC-{timezone.localdate():%Y%m%d}-{Invoice.objects.count() + 1:04d}'
		super().save(*args, **kwargs)

	def recalculate_totals(self, save=True):
		self.total_ht = sum((line.line_total() for line in self.lines.all()), Decimal('0'))
		self.vat_amount = (self.total_ht * self.vat_rate / Decimal('100')) if self.vat_enabled else Decimal('0')
		self.total = self.total_ht + self.vat_amount
		if save:
			self.save(update_fields=['total_ht', 'vat_amount', 'total'])

	@property
	def total_ttc(self):
		return self.total

	def __str__(self):
		return self.invoice_number or f"INV-{self.id}"


class InvoiceLine(models.Model):
	invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='lines')
	quantity = models.DecimalField(max_digits=12, decimal_places=2, default=1)
	designation = models.CharField(max_length=255)
	unit = models.CharField(max_length=30, default='unité')
	unit_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)

	def line_total(self):
		return self.quantity * self.unit_price
