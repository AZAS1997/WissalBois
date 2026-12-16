from django.urls import path

from .views import PurchaseOrderListView, BillListView

urlpatterns = [
    path('orders/', PurchaseOrderListView.as_view(), name='purchase-orders'),
    path('bills/', BillListView.as_view(), name='purchase-bills'),
]
