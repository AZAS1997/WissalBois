from decimal import Decimal
import pytest
from rest_framework.test import APIClient

from accounts.models import User
from inventory.models import Product, Warehouse, StockMovement
from sales.models import DeliveryNote


@pytest.mark.django_db
def test_dashboard_stats_empty_db_returns_safe_zeros():
    user = User.objects.create_user(username='dash_user_empty', password='pwd', role=User.Roles.ADMIN)
    client = APIClient()
    client.force_authenticate(user=user)

    resp = client.get('/api/dashboard-stats/')
    assert resp.status_code == 200
    data = resp.json()
    assert data['top_demanded_products'] == []
    assert data['supply_chain']['total_stock_value'] == 0.0
    assert data['supply_chain']['conformity_rate_pct'] == 100.0
    assert data['transport']['total_deliveries'] == 0
    assert data['transport']['delivery_completion_rate_pct'] == 0.0


@pytest.mark.django_db
def test_dashboard_stats_top_demanded_products_supply_chain_and_transport():
    user = User.objects.create_user(username='dash_admin', password='pwd', role=User.Roles.ADMIN)
    wh_casa = Warehouse.objects.create(name='Dépôt Casablanca', location='Casablanca')
    wh_fes = Warehouse.objects.create(name='Dépôt Fès', location='Fès')

    p_hetre = Product.objects.create(sku='HET-1', name='Poutre Hêtre', unit='ml', unit_price=Decimal('100.00'))
    p_pan = Product.objects.create(sku='PAN-1', name='Panneau Marine', unit='m2', unit_price=Decimal('300.00'))
    p_chene = Product.objects.create(sku='CH-1', name='Bois Chêne', unit='m2', unit_price=Decimal('500.00'))

    # Stock initial validé
    StockMovement.objects.create(
        warehouse=wh_casa, product=p_hetre, movement_type='IN',
        quantity=Decimal('500.00'), status='VALIDATED', note='Entrée Hêtre'
    )
    StockMovement.objects.create(
        warehouse=wh_fes, product=p_pan, movement_type='IN',
        quantity=Decimal('200.00'), status='VALIDATED', note='Entrée Panneau'
    )
    StockMovement.objects.create(
        warehouse=wh_casa, product=p_chene, movement_type='IN',
        quantity=Decimal('5.00'), status='VALIDATED', note='Entrée Chêne (faible stock)'
    )

    # Sorties / demande : 250 ml Hêtre, 80 m2 Panneau, 0 Chêne (+ 1 sortie REJETÉE à exclure)
    StockMovement.objects.create(
        warehouse=wh_casa, product=p_hetre, movement_type='OUT',
        quantity=Decimal('150.00'), status='VALIDATED', note='Expédition vers Tanger Med | Camion 1'
    )
    StockMovement.objects.create(
        warehouse=wh_casa, product=p_hetre, movement_type='OUT',
        quantity=Decimal('100.00'), status='PENDING', note='Expédition vers Tanger Med | Camion 2'
    )
    StockMovement.objects.create(
        warehouse=wh_fes, product=p_pan, movement_type='OUT',
        quantity=Decimal('80.00'), status='VALIDATED', note='Expédition vers Rabat | Camion 3'
    )
    StockMovement.objects.create(
        warehouse=wh_casa, product=p_chene, movement_type='OUT',
        quantity=Decimal('4.00'), status='REJECTED', note='Expédition annulée'
    )

    # Bons de livraison Transport
    DeliveryNote.objects.create(delivery_number='BL-T1', warehouse=wh_casa, destination='Tanger Med', status='livre')
    DeliveryNote.objects.create(delivery_number='BL-T2', warehouse=wh_fes, destination='Rabat', status='en_transit')

    client = APIClient()
    client.force_authenticate(user=user)
    resp = client.get('/api/dashboard-stats/')
    assert resp.status_code == 200
    data = resp.json()

    # Classement produits les plus demandés (Hêtre 250 > Panneau 80 > Chêne 0)
    top = data['top_demanded_products']
    assert [p['sku'] for p in top] == ['HET-1', 'PAN-1', 'CH-1']
    assert top[0]['demanded_quantity'] == 250.0
    assert top[0]['shipments_count'] == 2
    assert top[0]['demand_value'] == 25000.0
    assert top[1]['demanded_quantity'] == 80.0
    assert top[2]['demanded_quantity'] == 0.0  # sortie REJETÉE exclue

    # Supply Chain KPIs : Hêtre reste 250*100=25000, Panneau reste 120*300=36000, Chêne reste 5*500=2500 => 63500
    sc = data['supply_chain']
    assert sc['total_stock_value'] == 63500.0
    assert sc['total_receptions_in'] == 3
    assert sc['total_expeditions_out'] == 4
    assert sc['active_dispatches_out'] == 3
    assert sc['pending_validations'] == 1
    assert sc['low_stock_count'] == 1  # Chêne (5.00 <= 10)
    assert len(sc['warehouse_breakdown']) == 2

    # Transport KPIs
    tr = data['transport']
    assert tr['total_deliveries'] == 2
    assert tr['delivered_count'] == 1
    assert tr['in_transit_count'] == 1
    assert tr['delivery_completion_rate_pct'] == 50.0
    assert tr['pending_dispatches'] == 1
    assert tr['top_destinations'][0]['destination'] == 'Tanger Med'
    assert tr['top_destinations'][0]['trips_count'] == 3  # 1 BL + 2 OUT vers Tanger Med
