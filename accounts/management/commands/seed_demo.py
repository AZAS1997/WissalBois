from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from accounting.models import Account
from hr.models import Employee
from inventory.models import Product, Warehouse, StockMovement
from partners.models import Customer, Supplier
from production.models import BillOfMaterials, BOMItem, WorkOrder
from purchases.models import PurchaseOrder, PurchaseOrderLine, Bill
from sales.models import SalesOrder, SalesOrderLine, Invoice


class Command(BaseCommand):
    help = "Seed demo data for ERP Bois"

    def handle(self, *args, **options):
        User = get_user_model()

        admin_user, _ = User.objects.get_or_create(
            username='admin', defaults={'role': 'admin', 'email': 'admin@erp.local'}
        )
        if not admin_user.check_password('admin1234'):
            admin_user.set_password('admin1234')
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.save()

        comptable, _ = User.objects.get_or_create(
            username='comptable', defaults={'role': 'comptable', 'email': 'compta@erp.local'}
        )
        if not comptable.check_password('compta1234'):
            comptable.set_password('compta1234')
            comptable.is_staff = True
            comptable.save()

        assistante, _ = User.objects.get_or_create(
            username='assistante', defaults={'role': 'assistante', 'email': 'assist@erp.local'}
        )
        if not assistante.check_password('assist1234'):
            assistante.set_password('assist1234')
            assistante.is_staff = True
            assistante.save()

        for username, role, email in (
            ('amina', User.Roles.VENTE, 'amina@erp.local'),
            ('wissal', User.Roles.ACHAT, 'wissal@erp.local'),
            ('redouane', User.Roles.MANAGER, 'redouane@erp.local'),
        ):
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={'role': role, 'email': email},
            )
            user.role = role
            user.email = email
            if not user.check_password(username):
                user.set_password(username)
            user.is_staff = True
            user.save()

        for user in User.objects.exclude(username='admin'):
            if not user.is_staff:
                user.is_staff = True
                user.save()

        customer, _ = Customer.objects.get_or_create(name='Bois & Fils', email='client@bois.local')
        supplier, _ = Supplier.objects.get_or_create(name='Forest Supply', email='fournisseur@bois.local')
        warehouse, _ = Warehouse.objects.get_or_create(name='Dépôt Principal', location='Casablanca')

        product, _ = Product.objects.get_or_create(sku='BOIS-001', name='Chêne', unit_price=450, supplier=supplier)

        StockMovement.objects.get_or_create(
            product=product, warehouse=warehouse, movement_type='IN', quantity=50
        )

        order, _ = SalesOrder.objects.get_or_create(customer=customer, status='confirmé')
        SalesOrderLine.objects.get_or_create(order=order, product=product, quantity=5, unit_price=500)
        Invoice.objects.get_or_create(order=order, total=2500)

        po, _ = PurchaseOrder.objects.get_or_create(supplier=supplier, status='confirmé')
        PurchaseOrderLine.objects.get_or_create(order=po, product=product, quantity=10, unit_price=420)
        Bill.objects.get_or_create(order=po, total=4200)

        bom, _ = BillOfMaterials.objects.get_or_create(name='BOM Chêne', finished_product=product)
        BOMItem.objects.get_or_create(bom=bom, component=product, quantity=1)
        WorkOrder.objects.get_or_create(bom=bom, planned_quantity=10, status='en cours')

        Account.objects.get_or_create(code='701', name='Ventes de bois')
        Account.objects.get_or_create(code='601', name='Achats de bois')

        Employee.objects.get_or_create(first_name='Sara', last_name='Benkirane', role_title='Assistante')

        self.stdout.write(self.style.SUCCESS('Données de démonstration créées.'))
