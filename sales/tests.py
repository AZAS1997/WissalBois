from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model

from partners.models import Customer

from .models import Invoice, InvoiceLine, SalesOrder, SalesOrderLine
from inventory.models import Product


class InvoiceTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user('invoice-user', password='test1234')
        self.customer = Customer.objects.create(name='Client Test', customer_number='C-001')
        self.order = SalesOrder.objects.create(customer=self.customer, status='confirmé')

    def test_invoice_calculates_vat_and_total_ttc(self):
        invoice = Invoice.objects.create(order=self.order, vat_enabled=True, vat_rate=20)
        InvoiceLine.objects.create(invoice=invoice, quantity=2, designation='Palette bois', unit='unité', unit_price=100)
        InvoiceLine.objects.create(invoice=invoice, quantity=3, designation='Planche', unit='m2', unit_price=50)
        invoice.recalculate_totals()
        invoice.refresh_from_db()

        self.assertEqual(invoice.total_ht, 350)
        self.assertEqual(invoice.vat_amount, 70)
        self.assertEqual(invoice.total_ttc, 420)

    def test_invoice_preview_is_available(self):
        invoice = Invoice.objects.create(order=self.order)
        response = self.client.get(reverse('sales-invoice-preview', args=[invoice.pk]))

        self.assertEqual(response.status_code, 302, getattr(response.context.get('form'), 'errors', None))
        self.assertIn(reverse('login'), response.url)
        self.client.force_login(self.user)
        response = self.client.get(reverse('sales-invoice-preview', args=[invoice.pk]))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, invoice.invoice_number)

    def test_invoice_form_creates_lines_and_totals(self):
        self.client.force_login(self.user)
        response = self.client.post(reverse('sales-invoices'), {
            'issue_date': '2026-06-30',
            'order': self.order.pk,
            'vat_enabled': 'on',
            'vat_rate': '20',
            'lines-TOTAL_FORMS': '5',
            'lines-INITIAL_FORMS': '0',
            'lines-MIN_NUM_FORMS': '0',
            'lines-MAX_NUM_FORMS': '1000',
            'lines-0-quantity': '2',
            'lines-0-designation': 'Palette test',
            'lines-0-unit': 'unité',
            'lines-0-unit_price': '100',
        })

        self.assertRedirects(response, reverse('sales-invoices'))
        invoice = Invoice.objects.get(order=self.order)
        self.assertEqual(invoice.total, 240)
        self.assertEqual(invoice.lines.count(), 1)


class SalesOrderTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user('order-user', password='test1234')
        self.customer = Customer.objects.create(name='Client BC')
        self.product = Product.objects.create(sku='BOIS-001', name='Planche bois', unit_price=100)

    def test_order_calculates_vat_and_total(self):
        order = SalesOrder.objects.create(customer=self.customer)
        SalesOrderLine.objects.create(order=order, product=self.product, quantity=2, unit_price=100)
        order.recalculate_totals()
        order.refresh_from_db()

        self.assertEqual(order.total_ht, 200)
        self.assertEqual(order.vat_amount, 40)
        self.assertEqual(order.total_ttc, 240)

    def test_order_form_creates_lines_and_preview_requires_login(self):
        self.client.force_login(self.user)
        response = self.client.post(reverse('sales-orders'), {
            'order_date': '2026-06-30',
            'customer': self.customer.pk,
            'status': 'confirmé',
            'vat_enabled': 'on',
            'vat_rate': '20',
            'lines-TOTAL_FORMS': '5',
            'lines-INITIAL_FORMS': '0',
            'lines-MIN_NUM_FORMS': '0',
            'lines-MAX_NUM_FORMS': '1000',
            'lines-0-product': self.product.pk,
            'lines-0-quantity': '2',
            'lines-0-unit_price': '100',
        })

        self.assertEqual(response.status_code, 302, response.context['form'].errors.as_json())
        order = SalesOrder.objects.get(customer=self.customer)
        self.assertEqual(order.total, 240)
        self.assertEqual(order.lines.count(), 1)
        response = self.client.get(reverse('sales-order-preview', args=[order.pk]))
        self.assertEqual(response.status_code, 302)
        self.client.force_login(self.user)
        self.assertEqual(self.client.get(reverse('sales-order-preview', args=[order.pk])).status_code, 200)
