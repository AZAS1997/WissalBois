import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from sales.models import Invoice
from sales.services.bank_statement_extractor import parse_bank_statement_from_text, match_transactions_with_invoices

User = get_user_model()


def test_parse_bank_statement_text():
    sample_statement = """
    BANQUE POPULAIRE DU MAROC
    RELEVE DE COMPTE AU 30/06/2026
    Date Valeur  Libellé de l'Opération                Débit        Crédit
    02/06/2026   VIR SEPA RECU MONDELEZ MAROC 00061/2026            180 000,00
    05/06/2026   VERSEMENT CHQ NO 0048291 CHANTIERS BTP              51 528,00
    10/06/2026   PRELEVEMENT COTISATION ASSURANCE     1 200,00
    12/06/2026   VIR RECU CLIENT DIVERS 45000                        45 000,00
    """
    txs = parse_bank_statement_from_text(sample_statement)
    assert len(txs) >= 3

    # Trouver la transaction Mondelez
    mondelez_tx = next((t for t in txs if 'MONDELEZ' in t['label'].upper()), None)
    assert mondelez_tx is not None
    assert mondelez_tx['amount'] == 180000.0
    assert mondelez_tx['is_credit'] is True


@pytest.mark.django_db
def test_match_transactions_and_reconciliation_api():
    admin = User.objects.create_superuser(
        username='admin_test_bank',
        password='adminpassword123',
        email='admin_bank@example.com'
    )
    client = APIClient()
    client.force_authenticate(user=admin)

    # 1. Créer des factures impayées
    inv1 = Invoice.objects.create(
        invoice_number='00061/2026',
        customer_name='MONDELEZ MAROC',
        total=180000.00,
        total_ht=150000.00,
        vat_amount=30000.00,
        is_paid=False
    )
    inv2 = Invoice.objects.create(
        invoice_number='2026-1602',
        customer_name='Chantiers BTP',
        total=51528.00,
        total_ht=42940.00,
        vat_amount=8588.00,
        is_paid=False
    )
    inv_paid = Invoice.objects.create(
        invoice_number='PAID-999',
        customer_name='Client Comptant',
        total=10000.00,
        is_paid=True
    )

    transactions = [
        {
            "id": 1,
            "date": "2026-06-02",
            "label": "VIR SEPA RECU MONDELEZ MAROC 00061/2026",
            "amount": 180000.00,
            "type": "credit",
            "is_credit": True,
            "reference": "00061"
        },
        {
            "id": 2,
            "date": "2026-06-05",
            "label": "VERSEMENT CHQ CHANTIERS BTP 2026-1602",
            "amount": 51528.00,
            "type": "credit",
            "is_credit": True,
            "reference": "20261602"
        },
        {
            "id": 3,
            "date": "2026-06-10",
            "label": "FRAIS BANCAIRES",
            "amount": 220.00,
            "type": "debit",
            "is_credit": False,
            "reference": ""
        }
    ]

    unpaid_qs = Invoice.objects.filter(is_paid=False)
    matched_data = match_transactions_with_invoices(transactions, unpaid_qs)

    matched_txs = matched_data['matched_transactions']
    assert len(matched_txs) == 3

    # Vérification tx1 matched to inv1
    tx1_res = matched_txs[0]
    assert tx1_res['matched_invoice_id'] == inv1.id
    assert tx1_res['confidence'] == 'exact'

    # Vérification tx2 matched to inv2
    tx2_res = matched_txs[1]
    assert tx2_res['matched_invoice_id'] == inv2.id

    # 2. Tester l'endpoint de lettrage / rapprochement bancaire
    resp = client.post(
        '/api/invoices/reconcile_bank_statement/',
        {
            'reconciliations': [
                {
                    'invoice_id': inv1.id,
                    'amount': 180000.00,
                    'transaction_date': '2026-06-02',
                    'bank_reference': 'VIR-00061'
                },
                {
                    'invoice_id': inv2.id,
                    'amount': 51528.00,
                    'transaction_date': '2026-06-05',
                    'bank_reference': 'CHQ-20261602'
                }
            ]
        },
        format='json'
    )
    assert resp.status_code == 200
    res_json = resp.json()
    assert res_json['success'] is True
    assert res_json['reconciled_count'] == 2

    # Vérifier que les factures en base sont désormais payées
    inv1.refresh_from_db()
    inv2.refresh_from_db()
    assert inv1.is_paid is True
    assert inv2.is_paid is True
