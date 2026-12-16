from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
	fieldsets = UserAdmin.fieldsets + (
		('Département, Rôle et contact', {'fields': ('department', 'role', 'phone')}),
	)
	list_display = UserAdmin.list_display + ('department', 'role')
	list_filter = UserAdmin.list_filter + ('department', 'role')
