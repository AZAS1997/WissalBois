import pytest
from django.contrib.auth import get_user_model
from inventory.models import Product, Warehouse

@pytest.mark.django_db
def test_product_str():
    product = Product.objects.create(sku='TEST001', name='Test Product', unit='pcs', unit_price=9.99)
    assert str(product) == f"{product.sku} - {product.name}"

@pytest.mark.django_db
def test_warehouse_str():
    wh = Warehouse.objects.create(name='Main Warehouse', location='Paris')
    assert str(wh) == 'Main Warehouse'
