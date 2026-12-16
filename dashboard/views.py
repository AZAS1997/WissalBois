from django.contrib.auth.mixins import LoginRequiredMixin
from django.views.generic import TemplateView

from accounting.models import Account
from hr.models import Employee
from inventory.models import Product, StockMovement
from partners.models import Customer, Supplier
from production.models import WorkOrder
from purchases.models import PurchaseOrder
from sales.models import SalesOrder


class DashboardView(LoginRequiredMixin, TemplateView):
	template_name = 'dashboard/index.html'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context.update(
			{
				'products': Product.objects.count(),
				'customers': Customer.objects.count(),
				'suppliers': Supplier.objects.count(),
				'sales_orders': SalesOrder.objects.count(),
				'purchase_orders': PurchaseOrder.objects.count(),
				'work_orders': WorkOrder.objects.count(),
				'stock_moves': StockMovement.objects.count(),
				'employees': Employee.objects.count(),
				'accounts': Account.objects.count(),
			}
		)
		return context
