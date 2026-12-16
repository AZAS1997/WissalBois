from django.db import models


class Partner(models.Model):
	name = models.CharField(max_length=200)
	email = models.EmailField(blank=True)
	phone = models.CharField(max_length=50, blank=True)
	address = models.TextField(blank=True)

	class Meta:
		abstract = True

	def __str__(self):
		return self.name


class Customer(Partner):
	customer_number = models.CharField(max_length=50, blank=True)
	ice = models.CharField(max_length=50, blank=True)
	attention = models.CharField(max_length=150, blank=True)
	is_active = models.BooleanField(default=True)


class Supplier(Partner):
	is_active = models.BooleanField(default=True)
