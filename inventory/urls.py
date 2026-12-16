from django.urls import path

from .views import ProductListView, WarehouseListView, StockMovementListView

urlpatterns = [
    path('products/', ProductListView.as_view(), name='inventory-products'),
    path('warehouses/', WarehouseListView.as_view(), name='inventory-warehouses'),
    path('movements/', StockMovementListView.as_view(), name='inventory-movements'),
]
