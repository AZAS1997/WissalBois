from django import forms
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import redirect
from django.views.generic import ListView

from .models import Customer, Supplier


class CustomerForm(forms.ModelForm):
	class Meta:
		model = Customer
		fields = ['customer_number', 'name', 'address', 'ice', 'attention', 'email', 'phone']


class SupplierForm(forms.ModelForm):
	class Meta:
		model = Supplier
		fields = ['name', 'email', 'phone', 'address']


class CustomerListView(LoginRequiredMixin, ListView):
	model = Customer
	template_name = 'partners/customers.html'
	context_object_name = 'items'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['form'] = CustomerForm()
		return context

	def post(self, request, *args, **kwargs):
		form = CustomerForm(request.POST)
		if form.is_valid():
			form.save()
		return redirect('partners-customers')


class SupplierListView(LoginRequiredMixin, ListView):
	model = Supplier
	template_name = 'partners/suppliers.html'
	context_object_name = 'items'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['form'] = SupplierForm()
		return context

	def post(self, request, *args, **kwargs):
		form = SupplierForm(request.POST)
		if form.is_valid():
			form.save()
		return redirect('partners-suppliers')
