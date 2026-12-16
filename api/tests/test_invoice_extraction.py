import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from sales.models import Invoice

User = get_user_model()


@pytest.mark.django_db
def test_extract_document_and_create_invoice():
    admin = User.objects.create_superuser(
        username='admin_test_extract',
        password='adminpassword123',
        email='admin_extract@example.com'
    )
    client = APIClient()
    client.force_authenticate(user=admin)

    # 1. Tester l'extraction du document PDF
    with open('2026-1602.pdf', 'rb') as f:
        resp = client.post(
            '/api/invoices/extract_document/',
            {'file': f},
            format='multipart',
            HTTP_HOST='localhost'
        )
    assert resp.status_code == 200
    data = resp.json()
    assert data['success'] is True
    assert '2026 / 1602' in data['extracted_data']['invoice_number']
    assert data['extracted_data']['total'] == 51528.0

    # 2. Tester l'intégration de la facture extraite
    ext = data['extracted_data']
    import json
    with open('2026-1602.pdf', 'rb') as f:
        create_resp = client.post(
            '/api/invoices/',
            {
                'invoice_number': ext['invoice_number'],
                'customer_name': ext['customer_name'],
                'customer_address': ext['customer_address'],
                'issue_date': ext['issue_date'],
                'total_ht': ext['total_ht'],
                'vat_amount': ext['vat_amount'],
                'total': ext['total'],
                'is_imported': 'true',
                'is_paid': 'true',
                'items_detail': json.dumps(ext['items_detail']),
                'scanned_file': f
            },
            format='multipart',
            HTTP_HOST='localhost'
        )
        assert create_resp.status_code in [200, 201]
    created = Invoice.objects.get(invoice_number=ext['invoice_number'])
    assert created.is_imported is True
    assert float(created.total) == 51528.0
    assert len(created.items_detail) >= 1

    # 3. Tester l'intégration en tant que Bon de Livraison (BL)
    from sales.models import DeliveryNote, SalesOrder, Quote
    bl_resp = client.post(
        '/api/delivery-notes/',
        {
            'delivery_number': 'BL-2026-1602',
            'customer_name': ext['customer_name'],
            'customer_address': ext['customer_address'],
            'destination': 'Casablanca Site',
            'issue_date': ext['issue_date'],
            'total_ht': ext['total_ht'],
            'vat_amount': ext['vat_amount'],
            'total': ext['total'],
            'status': 'livre',
            'items_detail': json.dumps(ext['items_detail']),
        },
        format='multipart',
        HTTP_HOST='localhost'
    )
    assert bl_resp.status_code in [200, 201]
    bl = DeliveryNote.objects.get(delivery_number='BL-2026-1602')
    assert bl.customer_name == ext['customer_name']
    assert float(bl.total) == 51528.0

    # 4. Tester l'intégration en tant que Bon de Commande (BC)
    bc_resp = client.post(
        '/api/orders/',
        {
            'order_number': 'BC-2026-1602',
            'customer_name': ext['customer_name'],
            'order_date': ext['issue_date'],
            'total_ht': ext['total_ht'],
            'vat_amount': ext['vat_amount'],
            'total': ext['total'],
            'status': 'valide',
            'items_detail': json.dumps(ext['items_detail']),
        },
        format='multipart',
        HTTP_HOST='localhost'
    )
    assert bc_resp.status_code in [200, 201]
    bc = SalesOrder.objects.get(order_number='BC-2026-1602')
    assert float(bc.total) == 51528.0

    # 5. Tester l'intégration en tant que Devis
    dev_resp = client.post(
        '/api/quotes/',
        {
            'quote_number': 'DEV-2026-1602',
            'customer_name': ext['customer_name'],
            'date': ext['issue_date'],
            'total_ht': ext['total_ht'],
            'vat_amount': ext['vat_amount'],
            'total_ttc': ext['total'],
            'status': 'envoye',
            'items_detail': json.dumps(ext['items_detail']),
        },
        format='multipart',
        HTTP_HOST='localhost'
    )
    assert dev_resp.status_code in [200, 201]
    dev = Quote.objects.get(quote_number='DEV-2026-1602')
    assert float(dev.total_ttc) == 51528.0
