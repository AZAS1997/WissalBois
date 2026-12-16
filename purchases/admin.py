from django.contrib import admin

from .models import PurchaseOrder, PurchaseOrderLine, Bill


admin.site.register(PurchaseOrder)
admin.site.register(PurchaseOrderLine)
admin.site.register(Bill)
