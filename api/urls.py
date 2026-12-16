from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProductViewSet, WarehouseViewSet, StockMovementViewSet, UserViewSet,
    CustomerViewSet, QuoteViewSet, SalesOrderViewSet, DeliveryNoteViewSet, InvoiceViewSet,
    EmployeeViewSet, LeaveRequestViewSet, AttendanceViewSet, PayrollViewSet, ClaimViewSet,
    AccountViewSet, JournalEntryViewSet, VatDeductionViewSet, DashboardStatsViewSet,
    CustomTokenObtainPairView
)
from rest_framework_simplejwt.views import TokenRefreshView

router = DefaultRouter()
# Stock & Core
router.register(r'products', ProductViewSet)
router.register(r'warehouses', WarehouseViewSet)
router.register(r'stock-movements', StockMovementViewSet)
router.register(r'users', UserViewSet)
router.register(r'customers', CustomerViewSet)

# Commercial & Ventes
router.register(r'quotes', QuoteViewSet)
router.register(r'orders', SalesOrderViewSet)
router.register(r'delivery-notes', DeliveryNoteViewSet)
router.register(r'invoices', InvoiceViewSet)

# RH
router.register(r'employees', EmployeeViewSet)
router.register(r'leaves', LeaveRequestViewSet)
router.register(r'attendances', AttendanceViewSet)
router.register(r'payrolls', PayrollViewSet)
router.register(r'claims', ClaimViewSet)

# Comptabilité
router.register(r'accounts', AccountViewSet)
router.register(r'journal-entries', JournalEntryViewSet)
router.register(r'vat-deductions', VatDeductionViewSet)

# Dashboard Stats
router.register(r'dashboard-stats', DashboardStatsViewSet, basename='dashboard-stats')

urlpatterns = [
    path('', include(router.urls)),
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
