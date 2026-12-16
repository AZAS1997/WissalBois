from django.contrib import admin

from .models import SalesOrder, SalesOrderLine, Invoice


admin.site.register(SalesOrder)
admin.site.register(SalesOrderLine)
admin.site.register(Invoice)
