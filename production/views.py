from django.contrib.auth.mixins import LoginRequiredMixin
from django.views.generic import ListView

from .models import BillOfMaterials, WorkOrder


class BillOfMaterialsListView(LoginRequiredMixin, ListView):
	model = BillOfMaterials
	template_name = 'production/boms.html'
	context_object_name = 'items'


class WorkOrderListView(LoginRequiredMixin, ListView):
	model = WorkOrder
	template_name = 'production/workorders.html'
	context_object_name = 'items'
