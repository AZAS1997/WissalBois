from django.test import TestCase
from django.urls import reverse

from .models import User


class AccountsTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='test1234',
            role=User.Roles.COMPTABLE,
        )

    def test_login_page_renders(self):
        response = self.client.get(reverse('login'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Se connecter')

    def test_dashboard_requires_login(self):
        response = self.client.get(reverse('dashboard'))
        self.assertRedirects(response, f"{reverse('login')}?next={reverse('dashboard')}")

    def test_dashboard_accessible_after_login(self):
        self.client.login(username='testuser', password='test1234')
        response = self.client.get(reverse('dashboard'))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'Tableau de bord')

    def test_logout_redirects_to_login(self):
        self.client.login(username='testuser', password='test1234')
        response = self.client.post(reverse('logout'), follow=True)
        self.assertRedirects(response, reverse('login'))

    def test_sales_and_purchases_roles_are_available(self):
        self.assertEqual(User.Roles.VENTE.value, 'vente')
        self.assertEqual(User.Roles.VENTE.label, 'Vente')
        self.assertEqual(User.Roles.ACHAT.value, 'achat')
        self.assertEqual(User.Roles.ACHAT.label, 'Achat')

    def test_user_can_change_password(self):
        self.client.login(username='testuser', password='test1234')
        response = self.client.post(
            reverse('password_change'),
            {
                'old_password': 'test1234',
                'new_password1': 'new-secure-password-123',
                'new_password2': 'new-secure-password-123',
            },
        )
        self.assertRedirects(response, reverse('password_change_done'))
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('new-secure-password-123'))
