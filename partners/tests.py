from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse

from .models import Customer


class CustomerTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user('customer-user', password='test1234')

    def test_customer_form_saves_requested_fields(self):
        self.client.force_login(self.user)
        response = self.client.post(reverse('partners-customers'), {
            'customer_number': '00541802',
            'name': 'Wissal Bois',
            'address': 'Casablanca',
            'ice': '002655762000027',
            'attention': 'Amina',
            'email': 'contact@example.test',
            'phone': '0522000000',
        })

        self.assertRedirects(response, reverse('partners-customers'))
        customer = Customer.objects.get(customer_number='00541802')
        self.assertEqual(customer.ice, '002655762000027')
        self.assertEqual(customer.attention, 'Amina')
