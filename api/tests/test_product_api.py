import io
import openpyxl
import pytest
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework.test import APIClient
from inventory.models import Product

User = get_user_model()


@pytest.fixture
def user(db):
    return User.objects.create_superuser(username='testuser', password='testpass')


@pytest.fixture
def api_client(user):
    client = APIClient()
    response = client.post(
        reverse('token_obtain_pair'),
        {'username': 'testuser', 'password': 'testpass'},
        format='json',
    )
    assert response.status_code == 200, f'Token failed: {response.status_code}'
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {response.data["access"]}')
    return client


@pytest.fixture
def product(db):
    return Product.objects.create(sku='SKU001', name='Test Product', unit='pcs', unit_price=10.0)


@pytest.mark.django_db
def test_product_list(api_client, product):
    response = api_client.get(reverse('product-list'))
    assert response.status_code == 200
    data = response.json()
    assert any(item['sku'] == product.sku for item in data)


@pytest.mark.django_db
def test_product_search_index(api_client):
    Product.objects.create(sku='CH-OAK-01', name='Bois Chêne Massif de France', unit='m2', unit_price=350.0)
    Product.objects.create(sku='PIN-PINE-02', name='Planche Pin Sylvestre', unit='pcs', unit_price=45.0)

    # Recherche par nom
    res = api_client.get(reverse('product-list') + '?search=Chêne')
    assert res.status_code == 200
    results = res.json()
    assert len(results) == 1
    assert results[0]['sku'] == 'CH-OAK-01'

    # Recherche par SKU
    res2 = api_client.get(reverse('product-list') + '?search=PIN-PINE')
    assert res2.status_code == 200
    results2 = res2.json()
    assert len(results2) == 1
    assert results2[0]['sku'] == 'PIN-PINE-02'


@pytest.mark.django_db
def test_download_excel_template(api_client):
    url = reverse('product-download-template')
    response = api_client.get(url)
    assert response.status_code == 200
    assert 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' in response['Content-Type']
    assert 'Modele_Import_Produits_Wissal_Bois.xlsx' in response['Content-Disposition']

    # Vérification que le fichier est un classeur Excel valide
    wb = openpyxl.load_workbook(io.BytesIO(response.content))
    sheet = wb.active
    assert sheet.title == "Produits_Wissal_Bois"
    headers = [cell.value for cell in sheet[1]]
    assert "Référence (SKU) *" in headers
    assert "Désignation Produit *" in headers


@pytest.mark.django_db
def test_bulk_import_excel_valid(api_client):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.append(["Référence (SKU)", "Désignation", "Unité", "Prix Unitaire HT"])
    ws.append(["EXCEL-001", "Poutre Chêne Raboté 100x100", "ml", 185.50])
    ws.append(["EXCEL-002", "Panneau Triply OSB3 12mm", "m2", 95.00])

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)

    uploaded = SimpleUploadedFile(
        "import_produits.xlsx",
        buf.getvalue(),
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )

    url = reverse('product-bulk-import')
    res = api_client.post(url, {'file': uploaded, 'update_existing': 'true'}, format='multipart')
    assert res.status_code == 200
    data = res.json()
    assert data['success'] is True
    assert data['created_count'] == 2

    # Vérification en base de données
    p1 = Product.objects.get(sku='EXCEL-001')
    assert p1.name == "Poutre Chêne Raboté 100x100"
    assert p1.unit == "ml"
    assert p1.unit_price == Decimal('185.50')


@pytest.mark.django_db
def test_bulk_import_sql_injection_defense(api_client):
    """
    Test de sécurité : tentative d'injection SQL dans les champs SKU, Nom et Prix.
    L'ORM Django paramétré et le validateur de type doivent neutraliser toute tentative.
    """
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.append(["SKU", "Nom", "Unité", "Prix"])
    # Payloads d'injection SQL
    ws.append(["' OR '1'='1", "Chêne Injection '; DROP TABLE inventory_product; --", "m2", 100.00])
    ws.append(["SAFE-001", "Produit Valide", "pcs", "10.0; DROP TABLE auth_user;"])

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)

    uploaded = SimpleUploadedFile(
        "malicious.xlsx",
        buf.getvalue(),
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )

    url = reverse('product-bulk-import')
    res = api_client.post(url, {'file': uploaded}, format='multipart')
    assert res.status_code == 200
    data = res.json()

    # La table ne doit PAS être supprimée
    assert Product.objects.exists()
    assert User.objects.exists()

    # Le produit avec prix invalide contenant du SQL doit être rejeté proprement
    assert len(data['errors']) >= 1
    assert any("Prix invalide" in err['error'] for err in data['errors'])

    # Le produit avec la chaîne de test dans le SKU doit être stocké comme chaîne littérale inoffensive
    injected_prod = Product.objects.filter(sku__icontains="OR").first()
    assert injected_prod is not None
    assert "OR '1'='1" in injected_prod.sku  # Traité strictement comme une chaîne textuelle sans interprétation SQL


@pytest.mark.django_db
def test_bulk_import_csv(api_client):
    csv_content = """Référence;Désignation;Unité;Prix HT
CSV-001;Planche Hêtre Massif;pcs;120.00
CSV-002;Baguette d'angle Pin;ml;18.50
"""
    uploaded = SimpleUploadedFile(
        "produits.csv",
        csv_content.encode('utf-8-sig'),
        content_type="text/csv"
    )

    url = reverse('product-bulk-import')
    res = api_client.post(url, {'file': uploaded, 'update_existing': 'true'}, format='multipart')
    assert res.status_code == 200
    data = res.json()
    assert data['success'] is True
    assert data['created_count'] == 2
    assert Product.objects.filter(sku='CSV-001').exists()
