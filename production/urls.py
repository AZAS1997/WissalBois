from django.urls import path

from .views import BillOfMaterialsListView, WorkOrderListView

urlpatterns = [
    path('boms/', BillOfMaterialsListView.as_view(), name='production-boms'),
    path('workorders/', WorkOrderListView.as_view(), name='production-workorders'),
]
