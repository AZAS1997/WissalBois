from django import forms
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import redirect
from django.views.generic import ListView

from .models import PurchaseOrder, Bill


class PurchaseOrderForm(forms.ModelForm):
	class Meta:
		model = PurchaseOrder
		fields = ['supplier', 'status']


class BillForm(forms.ModelForm):
	class Meta:
		model = Bill
		fields = ['order', 'total']


class PurchaseOrderListView(LoginRequiredMixin, ListView):
	model = PurchaseOrder
	template_name = 'purchases/orders.html'
	context_object_name = 'items'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['form'] = PurchaseOrderForm()
		return context

	def post(self, request, *args, **kwargs):
		form = PurchaseOrderForm(request.POST)
		if form.is_valid():
			form.save()
		return redirect('purchase-orders')


class BillListView(LoginRequiredMixin, ListView):
	model = Bill
	template_name = 'purchases/bills.html'
	context_object_name = 'items'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['form'] = BillForm()
		return context

	def post(self, request, *args, **kwargs):
		form = BillForm(request.POST)
		if form.is_valid():
			form.save()
		return redirect('purchase-bills')
