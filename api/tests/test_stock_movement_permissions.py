import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from inventory.models import StockMovement, Product, Warehouse

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def create_user(db):
    def make_user(username, password, groups=None):
        user = User.objects.create_user(username=username, password=password)
        if groups:
            for group in groups:
                user.groups.add(group)
        return user
    return make_user


@pytest.fixture
def stock_movement_endpoint():
    return reverse('stockmovement-list')


@pytest.fixture
def setup_permissions(db):
    ct = ContentType.objects.get_for_model(StockMovement)
    for action in ['add', 'change', 'delete', 'view']:
        Permission.objects.get_or_create(codename=f'{action}_stockmovement', content_type=ct)


@pytest.fixture
def groups(db, setup_permissions):
    admin, _ = Group.objects.get_or_create(name='Admin')
    manager, _ = Group.objects.get_or_create(name='Manager')
    operator, _ = Group.objects.get_or_create(name='Operator')
    accountant, _ = Group.objects.get_or_create(name='Accountant')

    ct = ContentType.objects.get_for_model(StockMovement)
    # Admin: all perms
    admin.permissions.set(Permission.objects.filter(content_type=ct))
    # Manager: add, change, view
    manager.permissions.set(Permission.objects.filter(
        content_type=ct,
        codename__in=['add_stockmovement', 'change_stockmovement', 'view_stockmovement'],
    ))
    # Operator: view only
    operator.permissions.set(Permission.objects.filter(content_type=ct, codename='view_stockmovement'))
    # Accountant: no stockmovement perms
    accountant.permissions.clear()
    return {'admin': admin, 'manager': manager, 'operator': operator, 'accountant': accountant}


def obtain_jwt_token(client, username, password):
    token_url = reverse('token_obtain_pair')
    response = client.post(token_url, {'username': username, 'password': password}, format='json')
    assert response.status_code == 200, f'Token request failed: {response.status_code} {getattr(response, "data", response.content)}'
    return response.data['access']


def test_operator_can_list_but_not_create(api_client, create_user, groups, stock_movement_endpoint, db):
    product = Product.objects.create(sku='TEST01', name='Test Product', unit='pcs', unit_price=10)
    warehouse = Warehouse.objects.create(name='Main', location='HQ')
    user = create_user('operator_user', 'pass123', [groups['operator']])
    token = obtain_jwt_token(api_client, 'operator_user', 'pass123')
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    # List should succeed
    resp = api_client.get(stock_movement_endpoint)
    assert resp.status_code == 200
    # Create should be forbidden
    data = {
        'product': product.id,
        'warehouse': warehouse.id,
        'movement_type': 'IN',
        'quantity': '5',
        'note': 'test',
    }
    resp = api_client.post(stock_movement_endpoint, data, format='json')
    assert resp.status_code == 403


def test_manager_can_create_and_update_but_not_delete(api_client, create_user, groups, stock_movement_endpoint, db):
    product = Product.objects.create(sku='MGR01', name='Mgr Product', unit='pcs', unit_price=20)
    warehouse = Warehouse.objects.create(name='MgrWh', location='Site')
    user = create_user('manager_user', 'pass123', [groups['manager']])
    token = obtain_jwt_token(api_client, 'manager_user', 'pass123')
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    # Create should succeed (201)
    data = {
        'product': product.id,
        'warehouse': warehouse.id,
        'movement_type': 'IN',
        'quantity': '10',
        'note': 'mgr create',
    }
    resp = api_client.post(stock_movement_endpoint, data, format='json')
    assert resp.status_code == 201
    sm_id = resp.data['id']
    # Update should succeed (PUT)
    update_url = f'{stock_movement_endpoint}{sm_id}/'
    resp = api_client.put(update_url, {**data, 'quantity': '15'}, format='json')
    assert resp.status_code == 200
    # Delete should be forbidden
    resp = api_client.delete(update_url)
    assert resp.status_code == 403


def test_admin_has_full_access(api_client, create_user, groups, stock_movement_endpoint, db):
    product = Product.objects.create(sku='ADM01', name='Admin Product', unit='pcs', unit_price=30)
    warehouse = Warehouse.objects.create(name='AdminWh', location='HQ')
    user = create_user('admin_user', 'pass123', [groups['admin']])
    token = obtain_jwt_token(api_client, 'admin_user', 'pass123')
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    # List
    resp = api_client.get(stock_movement_endpoint)
    assert resp.status_code == 200
    # Create
    data = {
        'product': product.id,
        'warehouse': warehouse.id,
        'movement_type': 'IN',
        'quantity': '20',
        'note': 'admin create',
    }
    resp = api_client.post(stock_movement_endpoint, data, format='json')
    assert resp.status_code == 201
    sm_id = resp.data['id']
    # Update
    update_url = f'{stock_movement_endpoint}{sm_id}/'
    resp = api_client.patch(update_url, {'note': 'admin edit'}, format='json')
    assert resp.status_code == 200
    # Delete
    resp = api_client.delete(update_url)
    assert resp.status_code == 204


def test_accountant_cannot_access_stock_movement(api_client, create_user, groups, stock_movement_endpoint, db):
    user = create_user('accountant_user', 'pass123', [groups['accountant']])
    token = obtain_jwt_token(api_client, 'accountant_user', 'pass123')
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    resp = api_client.get(stock_movement_endpoint)
    assert resp.status_code == 403
    # POST also forbidden
    resp = api_client.post(stock_movement_endpoint, {}, format='json')
    assert resp.status_code == 403
