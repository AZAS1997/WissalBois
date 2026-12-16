from django.urls import path

from .views import SalesOrderListView, SalesOrderPreviewView, InvoiceListView, InvoicePreviewView, DeliveryNoteListView

urlpatterns = [
    path('orders/', SalesOrderListView.as_view(), name='sales-orders'),
    path('orders/<int:pk>/', SalesOrderPreviewView.as_view(), name='sales-order-preview'),
    path('invoices/', InvoiceListView.as_view(), name='sales-invoices'),
    path('invoices/<int:pk>/', InvoicePreviewView.as_view(), name='sales-invoice-preview'),
    path('deliveries/', DeliveryNoteListView.as_view(), name='sales-deliveries'),
]
