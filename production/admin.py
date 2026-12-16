from django.contrib import admin

from .models import BillOfMaterials, BOMItem, WorkOrder


admin.site.register(BillOfMaterials)
admin.site.register(BOMItem)
admin.site.register(WorkOrder)
