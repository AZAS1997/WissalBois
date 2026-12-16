from decimal import Decimal
import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from rest_framework.test import APIClient

from inventory.models import Product, Warehouse, StockMovement, WarehouseStock

User = get_user_model()


@pytest.fixture
def setup_rbac(db):
    call_command('create_roles')
    wh = Warehouse.objects.create(name='Dépôt Test Logistique', location='Casablanca')
    prod = Product.objects.create(sku='BOIS-TST-01', name='Panneau Test 18mm', unit='m2', unit_price=Decimal('200.00'))
    WarehouseStock.objects.create(warehouse=wh, product=prod, quantity=Decimal('50.00'))
    return {'warehouse': wh, 'product': prod}


def _auth_client(username, password):
    client = APIClient()
    resp = client.post(reverse('token_obtain_pair'), {'username': username, 'password': password}, format='json')
    assert resp.status_code == 200, resp.content
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {resp.data['access']}")
    return client, resp.data['user']


@pytest.mark.django_db
def test_admin_can_create_and_update_department_and_type(setup_rbac):
    User.objects.create_superuser(username='adm_dept', password='pass123', role='admin')
    client, adm_data = _auth_client('adm_dept', 'pass123')
    assert adm_data['department'] == 'direction'

    # Créer un Opérateur Magasinier dans le département Logistique
    create_resp = client.post('/api/users/', {
        'username': 'op_mag_01',
        'password': 'op123456',
        'first_name': 'Karim',
        'last_name': 'Fassi',
        'department': 'logistique',
        'role': 'operateur',
    }, format='json')
    assert create_resp.status_code == 201, create_resp.content
    assert create_resp.data['department'] == 'logistique'
    assert create_resp.data['role'] == 'operateur'

    op_user = User.objects.get(username='op_mag_01')
    assert op_user.groups.filter(name='Operator').exists()

    # Changer vers Responsable Achats sans préciser le département -> auto-synchro vers 'achats'
    patch_resp = client.patch(f'/api/users/{op_user.id}/', {'role': 'achat'}, format='json')
    assert patch_resp.status_code == 200
    assert patch_resp.data['department'] == 'achats'


@pytest.mark.django_db
def test_operateur_magasinier_vs_magasinier_privileges(setup_rbac):
    call_command('create_roles')
    admin = User.objects.create_superuser(username='adm_priv', password='pass123', role='admin')
    admin_client, _ = _auth_client('adm_priv', 'pass123')

    # Création via API pour s'assurer de l'assignation des groupes & départements
    r_op = admin_client.post('/api/users/', {
        'username': 'op_terrain',
        'password': 'pass123',
        'department': 'logistique',
        'role': 'operateur',
    }, format='json')
    assert r_op.status_code == 201

    r_mag = admin_client.post('/api/users/', {
        'username': 'mag_chef',
        'password': 'pass123',
        'department': 'logistique',
        'role': 'magasinier',
    }, format='json')
    assert r_mag.status_code == 201

    wh = setup_rbac['warehouse']
    prod = setup_rbac['product']

    # --- 1. Vérification OPÉRATEUR MAGASINIER ---
    op_client, op_jwt = _auth_client('op_terrain', 'pass123')
    assert op_jwt['department'] == 'logistique'
    assert op_jwt['role'] == 'operateur'

    # Lecture entrepôts OK, mais coûts/valeurs financières masqués
    wh_resp = op_client.get('/api/warehouses/')
    assert wh_resp.status_code == 200
    assert wh_resp.data[0]['total_stock_value'] is None
    assert wh_resp.data[0]['stocks'][0]['unit_price'] is None
    assert wh_resp.data[0]['stocks'][0]['total_value'] is None

    # Réception physique (+) autorisée -> statut PENDING
    rec_resp = op_client.post(f'/api/warehouses/{wh.id}/receive_stock/', {
        'product': prod.id,
        'quantity': '10',
        'note': 'Arrivage opérateur terrain',
    }, format='json')
    assert rec_resp.status_code == 200
    mov_id = rec_resp.data['movement_id']
    assert StockMovement.objects.get(id=mov_id).status == StockMovement.MovementStatus.PENDING

    # Expédition (-) strictement interdite pour Opérateur Magasinier
    exp_resp = op_client.post(f'/api/warehouses/{wh.id}/expedite_stock/', {
        'product': prod.id,
        'quantity': '5',
        'destination': 'Client X',
    }, format='json')
    assert exp_resp.status_code == 403

    # Validation Achats interdite
    val_resp = op_client.post(f'/api/stock-movements/{mov_id}/update_status/', {
        'status': StockMovement.MovementStatus.VALIDATED,
    }, format='json')
    assert val_resp.status_code == 403

    # Modification catalogue produits / devis interdite
    assert op_client.post('/api/products/', {'sku': 'X1', 'name': 'X', 'unit': 'm2', 'unit_price': 10}, format='json').status_code == 403
    assert op_client.post('/api/quotes/', {'quote_number': 'Q-FORBID', 'total': 100}, format='json').status_code == 403

    # --- 2. Vérification MAGASINIER ---
    mag_client, mag_jwt = _auth_client('mag_chef', 'pass123')
    assert mag_jwt['department'] == 'logistique'
    assert mag_jwt['role'] == 'magasinier'

    # Lecture entrepôts avec valorisation financière visible
    wh_mag = mag_client.get('/api/warehouses/')
    assert wh_mag.status_code == 200
    assert wh_mag.data[0]['total_stock_value'] is not None
    assert wh_mag.data[0]['stocks'][0]['unit_price'] is not None

    # Réception (+) ET Expédition (-) autorisées
    assert mag_client.post(f'/api/warehouses/{wh.id}/receive_stock/', {'product': prod.id, 'quantity': '5'}, format='json').status_code == 200
    assert mag_client.post(f'/api/warehouses/{wh.id}/expedite_stock/', {'product': prod.id, 'quantity': '5', 'destination': 'Client Y'}, format='json').status_code == 200

    # Mais validation Achats toujours interdite pour Magasinier
    assert mag_client.post(f'/api/stock-movements/{mov_id}/update_status/', {
        'status': StockMovement.MovementStatus.VALIDATED,
    }, format='json').status_code == 403
