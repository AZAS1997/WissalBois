from django import forms
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import redirect, render
from django.forms import inlineformset_factory
from django.views.generic import DetailView
from django.views.generic import ListView

from .models import SalesOrder, SalesOrderLine, Invoice, InvoiceLine, DeliveryNote


class SalesOrderForm(forms.ModelForm):
	class Meta:
		model = SalesOrder
		fields = ['order_number', 'order_date', 'customer', 'status', 'vat_enabled', 'vat_rate']
		widgets = {
			'order_date': forms.DateInput(attrs={'type': 'date'}),
			'vat_enabled': forms.CheckboxInput(),
		}

	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		self.fields['order_number'].required = False


class SalesOrderLineForm(forms.ModelForm):
	class Meta:
		model = SalesOrderLine
		fields = ['product', 'quantity', 'unit_price']

	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		for field in self.fields.values():
			field.required = False

	def clean(self):
		cleaned_data = super().clean()
		if not any(cleaned_data.values()):
			return {}
		return cleaned_data


SalesOrderLineFormSet = inlineformset_factory(
	SalesOrder,
	SalesOrderLine,
	form=SalesOrderLineForm,
	extra=5,
	can_delete=True,
)


class InvoiceForm(forms.ModelForm):
	class Meta:
		model = Invoice
		fields = ['invoice_number', 'issue_date', 'order', 'delivery_note', 'vat_enabled', 'vat_rate', 'scanned_file']
		widgets = {
			'issue_date': forms.DateInput(attrs={'type': 'date'}),
			'vat_enabled': forms.CheckboxInput(),
			'scanned_file': forms.ClearableFileInput(attrs={'accept': 'image/*,.pdf'}),
		}

	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		self.fields['invoice_number'].required = False
		self.fields['delivery_note'].required = False
		self.fields['scanned_file'].required = False


class InvoiceLineForm(forms.ModelForm):
	class Meta:
		model = InvoiceLine
		fields = ['quantity', 'designation', 'unit', 'unit_price']

	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		for field in self.fields.values():
			field.required = False

	def clean(self):
		cleaned_data = super().clean()
		if not any(cleaned_data.values()):
			return {}
		return cleaned_data


InvoiceLineFormSet = inlineformset_factory(
	Invoice,
	InvoiceLine,
	form=InvoiceLineForm,
	extra=5,
	can_delete=True,
)


class DeliveryNoteForm(forms.ModelForm):
	class Meta:
		model = DeliveryNote
		fields = ['order', 'status']


class SalesOrderListView(LoginRequiredMixin, ListView):
	model = SalesOrder
	template_name = 'sales/orders.html'
	context_object_name = 'items'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['form'] = SalesOrderForm()
		context['line_formset'] = SalesOrderLineFormSet()
		return context

	def post(self, request, *args, **kwargs):
		form = SalesOrderForm(request.POST)
		if form.is_valid():
			order = form.save()
			line_formset = SalesOrderLineFormSet(request.POST, instance=order)
			if line_formset.is_valid():
				line_formset.save()
				order.lines.filter(product__isnull=True).delete()
				order.recalculate_totals()
				return redirect('sales-orders')
			order.delete()
		else:
			line_formset = SalesOrderLineFormSet(request.POST)
		return render(request, self.template_name, {
			'items': self.get_queryset(),
			'form': form,
			'line_formset': line_formset,
		})


class SalesOrderPreviewView(LoginRequiredMixin, DetailView):
	model = SalesOrder
	template_name = 'sales/order_detail.html'
	context_object_name = 'order'


class InvoiceListView(LoginRequiredMixin, ListView):
	model = Invoice
	template_name = 'sales/invoices.html'
	context_object_name = 'items'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['form'] = InvoiceForm()
		context['line_formset'] = InvoiceLineFormSet()
		return context

	def post(self, request, *args, **kwargs):
		form = InvoiceForm(request.POST, request.FILES)
		if form.is_valid():
			invoice = form.save()
			line_formset = InvoiceLineFormSet(request.POST, instance=invoice)
			if line_formset.is_valid():
				line_formset.save()
				invoice.lines.filter(designation='').delete()
				invoice.recalculate_totals()
				return redirect('sales-invoices')
			invoice.delete()
		else:
			line_formset = InvoiceLineFormSet(request.POST)
		return render(request, self.template_name, {
			'items': self.get_queryset(),
			'form': form,
			'line_formset': line_formset,
		})


class InvoicePreviewView(LoginRequiredMixin, DetailView):
	model = Invoice
	template_name = 'sales/invoice_detail.html'
	context_object_name = 'invoice'


class DeliveryNoteListView(LoginRequiredMixin, ListView):
	model = DeliveryNote
	template_name = 'sales/deliveries.html'
	context_object_name = 'items'

	def get_context_data(self, **kwargs):
		context = super().get_context_data(**kwargs)
		context['form'] = DeliveryNoteForm()
		return context

	def post(self, request, *args, **kwargs):
		form = DeliveryNoteForm(request.POST)
		if form.is_valid():
			form.save()
		return redirect('sales-deliveries')
