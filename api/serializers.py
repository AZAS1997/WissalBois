from rest_framework import serializers
from inventory.models import Product, Warehouse, StockMovement, WarehouseStock
from sales.models import Quote, QuoteLine, SalesOrder, SalesOrderLine, DeliveryNote, Invoice, InvoiceLine
from hr.models import Employee, LeaveRequest, Attendance, Payroll, Claim
from accounting.models import Account, JournalEntry, JournalLine, VatDeductionEntry
from partners.models import Customer
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group

User = get_user_model()

ROLE_GROUP_MAP = {
    'admin': 'Admin',
    'direction': 'Admin',
    'commercial': 'Manager',
    'vente': 'Manager',
    'assistante': 'Manager',
    'achat': 'Manager',
    'rh': 'Manager',
    'responsable_rh': 'Manager',
    'responsable_service': 'Manager',
    'manager': 'Manager',
    'compta': 'Accountant',
    'comptable': 'Accountant',
    'magasinier': 'Operator',
    'operateur': 'Operator',
}

def _is_operateur_magasinier(context):
    request = context.get('request') if context else None
    user = getattr(request, 'user', None)
    if not user or not user.is_authenticated or user.is_superuser:
        return False
    return getattr(user, 'role', '') == 'operateur'

# --- INVENTORY & CORE ---
class WarehouseStockSerializer(serializers.ModelSerializer):
    product_id = serializers.ReadOnlyField(source='product.id')
    product_name = serializers.ReadOnlyField(source='product.name')
    product_sku = serializers.ReadOnlyField(source='product.sku')
    unit = serializers.ReadOnlyField(source='product.unit')
    unit_price = serializers.ReadOnlyField(source='product.unit_price')
    total_value = serializers.SerializerMethodField()
    pending_in_quantity = serializers.SerializerMethodField()

    class Meta:
        model = WarehouseStock
        fields = [
            'id', 'warehouse', 'product', 'product_id', 'product_name', 'product_sku',
            'unit', 'unit_price', 'quantity', 'pending_in_quantity', 'total_value', 'updated_at'
        ]

    def get_pending_in_quantity(self, obj):
        return float(StockMovement.pending_in_for(obj.warehouse_id, obj.product_id))

    def get_total_value(self, obj):
        if _is_operateur_magasinier(self.context):
            return None
        try:
            return float(obj.quantity * obj.product.unit_price)
        except Exception:
            return 0.0

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if _is_operateur_magasinier(self.context):
            data['unit_price'] = None
            data['total_value'] = None
        return data

class ProductSerializer(serializers.ModelSerializer):
    total_stock = serializers.SerializerMethodField()
    pending_in_stock = serializers.SerializerMethodField()
    depot_stocks = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ['id', 'sku', 'name', 'unit', 'unit_price', 'supplier', 'total_stock', 'pending_in_stock', 'depot_stocks']

    def get_total_stock(self, obj):
        return float(sum(s.quantity for s in obj.warehouse_stocks.all()))

    def get_pending_in_stock(self, obj):
        from decimal import Decimal
        from django.db.models import Sum
        agg = StockMovement.objects.filter(
            product=obj,
            movement_type=StockMovement.MovementType.IN,
            status=StockMovement.MovementStatus.PENDING,
        ).aggregate(total=Sum('quantity'))
        return float(agg['total'] or Decimal('0.00'))

    def get_depot_stocks(self, obj):
        return [
            {
                'warehouse_id': s.warehouse_id,
                'warehouse_name': s.warehouse.name,
                'quantity': float(s.quantity),
                'pending_in_quantity': float(StockMovement.pending_in_for(s.warehouse_id, s.product_id)),
            }
            for s in obj.warehouse_stocks.select_related('warehouse').all()
        ]

class WarehouseSerializer(serializers.ModelSerializer):
    stocks = WarehouseStockSerializer(many=True, read_only=True)
    total_products = serializers.SerializerMethodField()
    total_stock_value = serializers.SerializerMethodField()

    class Meta:
        model = Warehouse
        fields = ['id', 'name', 'location', 'stocks', 'total_products', 'total_stock_value']

    def get_total_products(self, obj):
        return obj.stocks.filter(quantity__gt=0).count()

    def get_total_stock_value(self, obj):
        if _is_operateur_magasinier(self.context):
            return None
        return float(sum(s.quantity * s.product.unit_price for s in obj.stocks.select_related('product').all()))

class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')
    product_sku = serializers.ReadOnlyField(source='product.sku')
    product_unit = serializers.ReadOnlyField(source='product.unit')
    warehouse_name = serializers.ReadOnlyField(source='warehouse.name')
    validated_by_name = serializers.SerializerMethodField()

    class Meta:
        model = StockMovement
        fields = '__all__'

    def get_validated_by_name(self, obj):
        if obj.validated_by:
            return obj.validated_by.get_full_name() or obj.validated_by.username
        return None

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'department', 'role', 'phone', 'is_active', 'date_joined', 'password']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        if not validated_data.get('department'):
            validated_data['department'] = User.ROLE_DEPARTMENT_MAP.get(
                validated_data.get('role', ''), User.Departments.LOGISTIQUE
            )
        user = User(**validated_data)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save()

        grp_name = ROLE_GROUP_MAP.get(user.role)
        if grp_name:
            grp = Group.objects.filter(name=grp_name).first()
            if grp:
                user.groups.add(grp)
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        old_role = instance.role
        if 'role' in validated_data and 'department' not in validated_data:
            mapped_dept = User.ROLE_DEPARTMENT_MAP.get(validated_data['role'])
            if mapped_dept:
                validated_data['department'] = mapped_dept
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()

        if instance.role != old_role:
            old_grp = ROLE_GROUP_MAP.get(old_role)
            if old_grp:
                g = Group.objects.filter(name=old_grp).first()
                if g:
                    instance.groups.remove(g)
            new_grp = ROLE_GROUP_MAP.get(instance.role)
            if new_grp:
                g = Group.objects.filter(name=new_grp).first()
                if g:
                    instance.groups.add(g)

        return instance


# --- PARTNERS ---
class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'


# --- COMMERCIAL & SALES ---
def _clean_multipart_dict(data, date_fields=()):
    if hasattr(data, 'dict'):
        data = data.dict()
    elif hasattr(data, 'copy'):
        data = dict(data)
    if 'items_detail' in data and isinstance(data['items_detail'], str):
        try:
            import json
            data['items_detail'] = json.loads(data['items_detail'])
        except Exception:
            pass
    for df in date_fields:
        if df in data and isinstance(data[df], str):
            raw_date = data[df].strip().replace('.', '/').replace('-', '/')
            parts = raw_date.split('/')
            if len(parts) == 3:
                if len(parts[0]) == 4:
                    data[df] = f"{parts[0]}-{parts[1].zfill(2)}-{parts[2].zfill(2)}"
                elif len(parts[2]) == 4:
                    data[df] = f"{parts[2]}-{parts[1].zfill(2)}-{parts[0].zfill(2)}"
    return data


class QuoteLineSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')

    class Meta:
        model = QuoteLine
        fields = '__all__'

class QuoteSerializer(serializers.ModelSerializer):
    customer_display = serializers.ReadOnlyField(source='customer.name')
    lines = QuoteLineSerializer(many=True, read_only=True)
    scanned_file_url = serializers.SerializerMethodField()

    class Meta:
        model = Quote
        fields = '__all__'

    def to_internal_value(self, data):
        data = _clean_multipart_dict(data, ('date', 'validity_date'))
        return super().to_internal_value(data)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not data.get('customer_name') and instance.customer:
            data['customer_name'] = instance.customer.name
        if not data.get('customer_address') and instance.customer:
            data['customer_address'] = instance.customer.address
        if not data.get('customer_ice') and instance.customer:
            data['customer_ice'] = instance.customer.ice
        return data

    def get_scanned_file_url(self, obj):
        if hasattr(obj, 'scanned_file') and obj.scanned_file:
            return obj.scanned_file.url
        return None

class SalesOrderLineSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')

    class Meta:
        model = SalesOrderLine
        fields = '__all__'

class SalesOrderSerializer(serializers.ModelSerializer):
    customer_display = serializers.ReadOnlyField(source='customer.name')
    lines = SalesOrderLineSerializer(many=True, read_only=True)
    scanned_file_url = serializers.SerializerMethodField()

    class Meta:
        model = SalesOrder
        fields = '__all__'

    def to_internal_value(self, data):
        data = _clean_multipart_dict(data, ('order_date',))
        return super().to_internal_value(data)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not data.get('customer_name') and instance.customer:
            data['customer_name'] = instance.customer.name
        if not data.get('customer_address') and instance.customer:
            data['customer_address'] = instance.customer.address
        if not data.get('customer_ice') and instance.customer:
            data['customer_ice'] = instance.customer.ice
        return data

    def get_scanned_file_url(self, obj):
        if hasattr(obj, 'scanned_file') and obj.scanned_file:
            return obj.scanned_file.url
        return None

class DeliveryNoteSerializer(serializers.ModelSerializer):
    order_number = serializers.ReadOnlyField(source='order.order_number')
    warehouse_name = serializers.ReadOnlyField(source='warehouse.name')
    scanned_file_url = serializers.SerializerMethodField()

    class Meta:
        model = DeliveryNote
        fields = '__all__'

    def to_internal_value(self, data):
        data = _clean_multipart_dict(data, ('issue_date',))
        return super().to_internal_value(data)

    def get_scanned_file_url(self, obj):
        if hasattr(obj, 'scanned_file') and obj.scanned_file:
            return obj.scanned_file.url
        return None

class InvoiceSerializer(serializers.ModelSerializer):
    scanned_file_url = serializers.SerializerMethodField()

    class Meta:
        model = Invoice
        fields = '__all__'

    def to_internal_value(self, data):
        data = _clean_multipart_dict(data, ('issue_date',))
        return super().to_internal_value(data)

    def get_scanned_file_url(self, obj):
        if hasattr(obj, 'scanned_file') and obj.scanned_file:
            return obj.scanned_file.url
        return None


# --- RESSOURCES HUMAINES (RH) ---
class EmployeeSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    days_until_deletion = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = '__all__'

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"

    def get_days_until_deletion(self, obj):
        if obj.is_active or not obj.scheduled_deletion_at:
            return None
        from math import ceil
        from django.utils import timezone
        remaining_secs = (obj.scheduled_deletion_at - timezone.now()).total_seconds()
        return max(0, ceil(remaining_secs / 86400))

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.__str__')
    employee_department = serializers.ReadOnlyField(source='employee.department')
    leave_type_display = serializers.CharField(source='get_leave_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    requested_by_name = serializers.SerializerMethodField()
    validated_by_name = serializers.SerializerMethodField()

    class Meta:
        model = LeaveRequest
        fields = '__all__'

    def get_requested_by_name(self, obj):
        if obj.requested_by:
            return obj.requested_by.get_full_name() or obj.requested_by.username
        return None

    def get_validated_by_name(self, obj):
        if obj.validated_by:
            return obj.validated_by.get_full_name() or obj.validated_by.username
        return None

class AttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.__str__')

    class Meta:
        model = Attendance
        fields = '__all__'

class PayrollSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.__str__')

    class Meta:
        model = Payroll
        fields = '__all__'

class ClaimSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.__str__')

    class Meta:
        model = Claim
        fields = '__all__'


# --- COMPTABILITÉ & FINANCE ---
class AccountSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_account_type_display', read_only=True)

    class Meta:
        model = Account
        fields = '__all__'

class JournalLineSerializer(serializers.ModelSerializer):
    account_code = serializers.ReadOnlyField(source='account.code')
    account_name = serializers.ReadOnlyField(source='account.name')

    class Meta:
        model = JournalLine
        fields = '__all__'

class JournalEntrySerializer(serializers.ModelSerializer):
    lines = JournalLineSerializer(many=True, read_only=True)

    class Meta:
        model = JournalEntry
        fields = '__all__'


class VatDeductionEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = VatDeductionEntry
        fields = '__all__'

