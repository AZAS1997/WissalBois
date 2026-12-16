from django.urls import path

from .views import CustomerListView, SupplierListView

urlpatterns = [
    path('customers/', CustomerListView.as_view(), name='partners-customers'),
    path('suppliers/', SupplierListView.as_view(), name='partners-suppliers'),
]
