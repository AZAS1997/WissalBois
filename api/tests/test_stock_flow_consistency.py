from decimal import Decimal
import pytest
from django.core.exceptions import ValidationError
from rest_framework.test import APIClient

from accounts.models import User
from inventory.models import Product, Warehouse, StockMovement, WarehouseStock
from sales.models import DeliveryNote


@pytest.fixture
def stock_env(db):
    admin = User.objects.create_user(
        username='stock_admin',
        password='pwd',
        department=User.Departments.DIRECTION,
        role=User.Roles.ADMIN,
    )
    achat = User.objects.create_user(
        username='stock_achat',
        password='pwd',
        department=User.Departments.ACHATS,
        role=User.Roles.ACHAT,
    )
    mag = User.objects.create_user(
        username='stock_mag',
        password='pwd',
        department=User.Departments.LOGISTIQUE,
        role=User.Roles.MAGASINIER,
    )
    op = User.objects.create_user(
        username='stock_op',
        password='pwd',
        department=User.Departments.LOGISTIQUE,
        role=User.Roles.OPERATEUR,
    )
    comm = User.objects.create_user(
        username='stock_comm',
        password='pwd',
        department=User.Departments.COMMERCIAL,
        role=User.Roles.COMMERCIAL,
    )
    wh_casa = Warehouse.objects.create(name='Dépôt Casablanca Test', location='Casablanca')
    wh_fes = Warehouse.objects.create(name='Dépôt Fès Test', location='Fès')
    prod = Product.objects.create(
        sku='TEST-PAN-01',
        name='Panneau Marine Test',
        unit='m2',
        unit_price=Decimal('200.00'),
    )
    return {
        'admin': admin,
        'achat': achat,
        'mag': mag,
        'op': op,
        'comm': comm,
        'wh_casa': wh_casa,
        'wh_fes': wh_fes,
        'prod': prod,
    }


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


@pytest.mark.django_db
def test_pending_reception_does_not_inflate_available_stock_until_validated(stock_env):
    op_client = _client(stock_env['op'])
    achat_client = _client(stock_env['achat'])
    mag_client = _client(stock_env['mag'])
    wh = stock_env['wh_casa']
    prod = stock_env['prod']

    # 1. Opérateur reçoit 100 m2 -> PENDING (ne doit PAS gonfler le stock disponible)
    rec = op_client.post(
        f'/api/warehouses/{wh.id}/receive_stock/',
        {'product': prod.id, 'quantity': '100.00', 'note': 'Camion 1'},
        format='json',
    )
    assert rec.status_code == 200
    mov_id = rec.json()['movement_id']
    assert rec.json()['new_stock_quantity'] == 0.0
    assert rec.json()['pending_in_quantity'] == 100.0

    # Expédition bloquée tant que la réception n'est pas validée par les Achats
    exp_blocked = mag_client.post(
        f'/api/warehouses/{wh.id}/expedite_stock/',
        {'product': prod.id, 'quantity': '10.00', 'destination': 'Chantier A'},
        format='json',
    )
    assert exp_blocked.status_code == 400

    # 2. Achats valide -> Stock disponible devient 100.00, pending_in retombe à 0
    val = achat_client.post(
        f'/api/stock-movements/{mov_id}/update_status/',
        {'status': StockMovement.MovementStatus.VALIDATED},
        format='json',
    )
    assert val.status_code == 200
    assert val.json()['new_stock_quantity'] == 100.0
    assert val.json()['pending_in_quantity'] == 0.0

    # Expédition (même par Admin) démarre TOUJOURS en PENDING et réserve le stock immédiatement
    admin_client = _client(stock_env['admin'])
    exp_ok = mag_client.post(
        f'/api/warehouses/{wh.id}/expedite_stock/',
        {'product': prod.id, 'quantity': '35.00', 'destination': 'Chantier A'},
        format='json',
    )
    assert exp_ok.status_code == 200
    assert exp_ok.json()['new_stock_quantity'] == 65.0
    out_mov = StockMovement.objects.get(id=exp_ok.json()['movement_id'])
    assert out_mov.status == StockMovement.MovementStatus.PENDING

    # Admin créant directement une sortie ou entrée via /api/stock-movements/ obtient aussi PENDING
    admin_out = admin_client.post(
        '/api/stock-movements/',
        {'warehouse': wh.id, 'product': prod.id, 'movement_type': 'OUT', 'quantity': '5.00', 'status': 'VALIDATED'},
        format='json',
    )
    assert admin_out.status_code == 201
    assert admin_out.json()['status'] == StockMovement.MovementStatus.PENDING
    assert WarehouseStock.objects.get(warehouse=wh, product=prod).quantity == Decimal('60.00')

    # Valider l'expédition admin_out la passe à VALIDATED sans double-déduire (toujours 60.00)
    val_out = achat_client.post(
        f"/api/stock-movements/{admin_out.json()['id']}/update_status/",
        {'status': StockMovement.MovementStatus.VALIDATED},
        format='json',
    )
    assert val_out.status_code == 200
    assert val_out.json()['new_stock_quantity'] == 60.0

    # Rejeter une expédition PENDING ou VALIDATED réintègre le stock (60 + 5 = 65)
    rej_out = achat_client.post(
        f"/api/stock-movements/{admin_out.json()['id']}/update_status/",
        {'status': StockMovement.MovementStatus.REJECTED},
        format='json',
    )
    assert rej_out.status_code == 200
    assert rej_out.json()['new_stock_quantity'] == 65.0


@pytest.mark.django_db
def test_status_roundtrips_have_zero_drift_and_block_unvalidating_consumed_stock(stock_env):
    achat_client = _client(stock_env['achat'])
    mag_client = _client(stock_env['mag'])
    wh = stock_env['wh_casa']
    prod = stock_env['prod']

    mov_in = StockMovement.objects.create(
        warehouse=wh,
        product=prod,
        movement_type=StockMovement.MovementType.IN,
        quantity=Decimal('80.00'),
        status=StockMovement.MovementStatus.PENDING,
        note='Entrée initiale',
    )
    ws = WarehouseStock.objects.get(warehouse=wh, product=prod)
    assert ws.quantity == Decimal('0.00')

    # PENDING -> VALIDATED -> PENDING -> REJECTED -> PENDING -> VALIDATED
    for st, expected in [
        ('VALIDATED', Decimal('80.00')),
        ('PENDING', Decimal('0.00')),
        ('REJECTED', Decimal('0.00')),
        ('PENDING', Decimal('0.00')),
        ('VALIDATED', Decimal('80.00')),
    ]:
        r = achat_client.post(f'/api/stock-movements/{mov_in.id}/update_status/', {'status': st}, format='json')
        assert r.status_code == 200
        ws.refresh_from_db()
        assert ws.quantity == expected

    # Expédier 50 -> reste 30
    exp = mag_client.post(
        f'/api/warehouses/{wh.id}/expedite_stock/',
        {'product': prod.id, 'quantity': '50.00', 'destination': 'Client X'},
        format='json',
    )
    assert exp.status_code == 200
    exp_id = exp.json()['movement_id']
    ws.refresh_from_db()
    assert ws.quantity == Decimal('30.00')

    # Impossible de rejeter l'entrée de 80 quand 50 ont déjà été expédiés (30 - 80 < 0)
    bad_rej = achat_client.post(
        f'/api/stock-movements/{mov_in.id}/update_status/',
        {'status': 'REJECTED'},
        format='json',
    )
    assert bad_rej.status_code == 400
    ws.refresh_from_db()
    assert ws.quantity == Decimal('30.00')

    # Rejeter l'expédition de 50 réintègre 50 -> stock revient à 80
    rej_out = achat_client.post(
        f'/api/stock-movements/{exp_id}/update_status/',
        {'status': 'REJECTED'},
        format='json',
    )
    assert rej_out.status_code == 200
    ws.refresh_from_db()
    assert ws.quantity == Decimal('80.00')

    # Maintenant le rejet de l'entrée de 80 est possible -> stock revient exactement à 0
    ok_rej_in = achat_client.post(
        f'/api/stock-movements/{mov_in.id}/update_status/',
        {'status': 'REJECTED'},
        format='json',
    )
    assert ok_rej_in.status_code == 200
    ws.refresh_from_db()
    assert ws.quantity == Decimal('0.00')


@pytest.mark.django_db
def test_put_delete_and_warehouse_change_keep_stock_coherent(stock_env):
    admin_client = _client(stock_env['admin'])
    wh1 = stock_env['wh_casa']
    wh2 = stock_env['wh_fes']
    prod = stock_env['prod']

    # Créer une entrée -> démarre toujours en PENDING, puis validation via update_status
    r_in = admin_client.post(
        '/api/stock-movements/',
        {
            'warehouse': wh1.id,
            'product': prod.id,
            'movement_type': 'IN',
            'quantity': '50.00',
            'note': 'Lot 1',
        },
        format='json',
    )
    assert r_in.status_code == 201
    in_id = r_in.json()['id']
    assert r_in.json()['status'] == StockMovement.MovementStatus.PENDING
    assert WarehouseStock.objects.get(warehouse=wh1, product=prod).quantity == Decimal('0.00')

    assert admin_client.post(
        f'/api/stock-movements/{in_id}/update_status/',
        {'status': StockMovement.MovementStatus.VALIDATED},
        format='json',
    ).status_code == 200
    assert WarehouseStock.objects.get(warehouse=wh1, product=prod).quantity == Decimal('50.00')

    # PUT change la quantité 50 -> 65 : doit augmenter WarehouseStock à 65
    r_put = admin_client.put(
        f'/api/stock-movements/{in_id}/',
        {
            'warehouse': wh1.id,
            'product': prod.id,
            'movement_type': 'IN',
            'quantity': '65.00',
            'status': 'VALIDATED',
            'note': 'Lot 1 corrigé',
        },
        format='json',
    )
    assert r_put.status_code == 200
    assert WarehouseStock.objects.get(warehouse=wh1, product=prod).quantity == Decimal('65.00')

    # Créer une sortie de 25 -> démarre PENDING et réserve immédiatement (reste 40)
    r_out = admin_client.post(
        '/api/stock-movements/',
        {
            'warehouse': wh1.id,
            'product': prod.id,
            'movement_type': 'OUT',
            'quantity': '25.00',
            'note': 'Sortie test',
        },
        format='json',
    )
    assert r_out.status_code == 201
    out_id = r_out.json()['id']
    assert StockMovement.objects.get(id=out_id).status == StockMovement.MovementStatus.PENDING
    assert WarehouseStock.objects.get(warehouse=wh1, product=prod).quantity == Decimal('40.00')

    # Supprimer l'entrée de 65 pendant qu'une sortie de 25 existe -> bloqué (400)
    del_in_blocked = admin_client.delete(f'/api/stock-movements/{in_id}/')
    assert del_in_blocked.status_code == 400
    assert WarehouseStock.objects.get(warehouse=wh1, product=prod).quantity == Decimal('40.00')

    # Transférer l'entrée de 65 vers Fès -> bloqué car Casa passerait à -25
    move_wh_blocked = admin_client.patch(
        f'/api/stock-movements/{in_id}/',
        {'warehouse': wh2.id},
        format='json',
    )
    assert move_wh_blocked.status_code == 400

    # Supprimer la sortie de 25 -> Casa remonte à 65
    assert admin_client.delete(f'/api/stock-movements/{out_id}/').status_code == 204
    assert WarehouseStock.objects.get(warehouse=wh1, product=prod).quantity == Decimal('65.00')

    # Déplacer l'entrée de 65 de Casa -> Fès réussit proprement
    move_wh_ok = admin_client.patch(
        f'/api/stock-movements/{in_id}/',
        {'warehouse': wh2.id},
        format='json',
    )
    assert move_wh_ok.status_code == 200
    assert WarehouseStock.objects.get(warehouse=wh1, product=prod).quantity == Decimal('0.00')
    assert WarehouseStock.objects.get(warehouse=wh2, product=prod).quantity == Decimal('65.00')


@pytest.mark.django_db
def test_delivery_note_rolls_back_atomically_on_insufficient_stock(stock_env):
    comm_client = _client(stock_env['comm'])
    wh = stock_env['wh_casa']
    prod = stock_env['prod']

    StockMovement.objects.create(
        warehouse=wh,
        product=prod,
        movement_type=StockMovement.MovementType.IN,
        quantity=Decimal('20.00'),
        status=StockMovement.MovementStatus.VALIDATED,
        note='Stock initial test',
    )

    # BL demandant 50 (> 20 disponibles) doit échouer (400) et NE PAS créer de BL orphelin
    bad_bl = comm_client.post(
        '/api/delivery-notes/',
        {
            'customer_name': 'Client Test',
            'destination': 'Tanger',
            'warehouse': wh.id,
            'items_detail': [{'sku': prod.sku, 'designation': prod.name, 'quantity': 50}],
        },
        format='json',
    )
    assert bad_bl.status_code == 400
    assert DeliveryNote.objects.count() == 0
    assert WarehouseStock.objects.get(warehouse=wh, product=prod).quantity == Decimal('20.00')

    # BL demandant 12 réussit et crée un mouvement OUT VALIDATED
    ok_bl = comm_client.post(
        '/api/delivery-notes/',
        {
            'customer_name': 'Client Test',
            'destination': 'Tanger',
            'warehouse': wh.id,
            'items_detail': [{'sku': prod.sku, 'designation': prod.name, 'quantity': 12}],
        },
        format='json',
    )
    assert ok_bl.status_code == 201
    assert DeliveryNote.objects.count() == 1
    assert WarehouseStock.objects.get(warehouse=wh, product=prod).quantity == Decimal('8.00')
    bl_mov = StockMovement.objects.filter(warehouse=wh, product=prod, movement_type='OUT').first()
    assert bl_mov is not None
    assert bl_mov.status == StockMovement.MovementStatus.PENDING


@pytest.mark.django_db
def test_recalculate_from_movements_heals_double_counted_stock(stock_env):
    wh = stock_env['wh_casa']
    prod = stock_env['prod']

    StockMovement.objects.create(
        warehouse=wh,
        product=prod,
        movement_type=StockMovement.MovementType.IN,
        quantity=Decimal('100.00'),
        status=StockMovement.MovementStatus.VALIDATED,
        note='Ouverture',
    )
    StockMovement.objects.create(
        warehouse=wh,
        product=prod,
        movement_type=StockMovement.MovementType.OUT,
        quantity=Decimal('30.00'),
        status=StockMovement.MovementStatus.VALIDATED,
        note='Sortie',
    )
    # Simuler corruption (ex: double-comptage en base)
    WarehouseStock.objects.filter(warehouse=wh, product=prod).update(quantity=Decimal('170.00'))

    WarehouseStock.recalculate_from_movements(warehouse_id=wh.id, product_id=prod.id)
    assert WarehouseStock.objects.get(warehouse=wh, product=prod).quantity == Decimal('70.00')


@pytest.mark.django_db
def test_only_achat_and_admin_can_validate_or_reject_movements(stock_env):
    """Commercial & Vente peuvent consulter les flux, mais la main de validation/rejet appartient aux Achats (et Admin)."""
    vente_user = User.objects.create_user(
        username='stock_vente',
        password='pwd',
        department=User.Departments.COMMERCIAL,
        role=User.Roles.VENTE,
    )
    comm_client = _client(stock_env['comm'])
    vente_client = _client(vente_user)
    achat_client = _client(stock_env['achat'])
    wh = stock_env['wh_casa']
    prod = stock_env['prod']

    mov = StockMovement.objects.create(
        warehouse=wh,
        product=prod,
        movement_type=StockMovement.MovementType.IN,
        quantity=Decimal('40.00'),
        status=StockMovement.MovementStatus.PENDING,
        note='Arrivage à contrôler par Achats',
    )

    # Commercial peut consulter la liste en lecture seule (sous Commercial > Validation des Flux)
    list_resp = comm_client.get('/api/stock-movements/')
    assert list_resp.status_code == 200

    # Mais Commercial et Vente n'ont PAS la main pour valider ou rejeter
    for client_role in (comm_client, vente_client):
        for target_status in (StockMovement.MovementStatus.VALIDATED, StockMovement.MovementStatus.REJECTED):
            resp = client_role.post(
                f'/api/stock-movements/{mov.id}/update_status/',
                {'status': target_status},
                format='json',
            )
            assert resp.status_code == 403
        # Ni contournement via PATCH direct
        patch_resp = client_role.patch(
            f'/api/stock-movements/{mov.id}/',
            {'status': StockMovement.MovementStatus.VALIDATED},
            format='json',
        )
        assert patch_resp.status_code == 403

    mov.refresh_from_db()
    assert mov.status == StockMovement.MovementStatus.PENDING
    assert WarehouseStock.objects.get(warehouse=wh, product=prod).quantity == Decimal('0.00')

    # Seul Achats (ou Admin) a la main pour valider
    ok_resp = achat_client.post(
        f'/api/stock-movements/{mov.id}/update_status/',
        {'status': StockMovement.MovementStatus.VALIDATED},
        format='json',
    )
    assert ok_resp.status_code == 200
    mov.refresh_from_db()
    assert mov.status == StockMovement.MovementStatus.VALIDATED
    assert WarehouseStock.objects.get(warehouse=wh, product=prod).quantity == Decimal('40.00')
