from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from inventory.models import Product, Warehouse, StockMovement
from accounting.models import Account, JournalEntry, JournalLine


class Command(BaseCommand):
    help = 'Create initial RBAC groups and assign model permissions'

    def handle(self, *args, **options):
        # Define groups and their permission sets
        groups_permissions = {
            'Admin': {
                'add': True,
                'change': True,
                'delete': True,
                'view': True,
            },
            'Manager': {
                'add': True,
                'change': True,
                'delete': False,
                'view': True,
            },
            'Operator': {
                'add': False,
                'change': False,
                'delete': False,
                'view': True,
            },
            'Accountant': {
                'add': True,
                'change': True,
                'delete': True,
                'view': True,
            },
        }

        # Models for inventory permissions
        inventory_models = [Product, Warehouse, StockMovement]
        # Models for accounting permissions
        accounting_models = [Account, JournalEntry, JournalLine]

        for group_name, perms in groups_permissions.items():
            group, created = Group.objects.get_or_create(name=group_name)
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created group {group_name}'))
            else:
                self.stdout.write(f'Group {group_name} already exists')
            # Clear existing permissions to avoid duplication
            group.permissions.clear()

            if group_name != 'Accountant':
                # Assign inventory permissions
                for model in inventory_models:
                    ct = ContentType.objects.get_for_model(model)
                    for action, allow in perms.items():
                        if allow:
                            codename = f'{action}_{model._meta.model_name}'
                            try:
                                perm = Permission.objects.get(content_type=ct, codename=codename)
                                group.permissions.add(perm)
                            except Permission.DoesNotExist:
                                self.stdout.write(self.style.WARNING(f'Permission {codename} not found'))
            else:
                # Accountant: full permissions on accounting models only
                for model in accounting_models:
                    ct = ContentType.objects.get_for_model(model)
                    for action, allow in perms.items():
                        if allow:
                            codename = f'{action}_{model._meta.model_name}'
                            try:
                                perm = Permission.objects.get(content_type=ct, codename=codename)
                                group.permissions.add(perm)
                            except Permission.DoesNotExist:
                                self.stdout.write(self.style.WARNING(f'Permission {codename} not found'))

        self.stdout.write(self.style.SUCCESS('RBAC groups and permissions setup complete'))
