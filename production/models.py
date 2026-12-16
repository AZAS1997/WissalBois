from django.db import models

from inventory.models import Product


class BillOfMaterials(models.Model):
	name = models.CharField(max_length=200)
	finished_product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='boms')

	def __str__(self):
		return self.name


class BOMItem(models.Model):
	bom = models.ForeignKey(BillOfMaterials, on_delete=models.CASCADE, related_name='items')
	component = models.ForeignKey(Product, on_delete=models.PROTECT)
	quantity = models.DecimalField(max_digits=12, decimal_places=2)


class WorkOrder(models.Model):
	bom = models.ForeignKey(BillOfMaterials, on_delete=models.PROTECT)
	planned_quantity = models.DecimalField(max_digits=12, decimal_places=2)
	status = models.CharField(max_length=20, default='planifié')
	created_at = models.DateTimeField(auto_now_add=True)
