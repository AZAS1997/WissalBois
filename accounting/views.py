from django.views.generic import ListView

from accounts.mixins import RoleRequiredMixin

from .models import Account, JournalEntry


class AccountListView(RoleRequiredMixin, ListView):
	model = Account
	template_name = 'accounting/accounts.html'
	context_object_name = 'items'
	allowed_roles = ['comptable', 'Accountant', 'admin', 'Admin', 'manager', 'Manager']


class JournalEntryListView(RoleRequiredMixin, ListView):
	model = JournalEntry
	template_name = 'accounting/journals.html'
	context_object_name = 'items'
	allowed_roles = ['comptable', 'Accountant', 'admin', 'Admin', 'manager', 'Manager']
