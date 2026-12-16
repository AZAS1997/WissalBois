from django.contrib.auth.mixins import LoginRequiredMixin
from django.views.generic import ListView

from .models import Product, Warehouse, StockMovement


class ProductListView(LoginRequiredMixin, ListView):
	model = Product
	template_name = 'inventory/products.html'
	context_object_name = 'items'


class WarehouseListView(LoginRequiredMixin, ListView):
	model = Warehouse
	template_name = 'inventory/warehouses.html'
	context_object_name = 'items'


class StockMovementListView(LoginRequiredMixin, ListView):
	model = StockMovement
	template_name = 'inventory/movements.html'
	context_object_name = 'items'
