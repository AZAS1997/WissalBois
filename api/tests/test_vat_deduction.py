import io
from decimal import Decimal
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from rest_framework import status
import openpyxl

from accounting.models import VatDeductionEntry
from accounting.services.vat_deduction_importer import (
    generate_vat_deduction_excel,
    generate_vat_deduction_template,
    import_vat_deduction_from_file
)

User = get_user_model()


class VatDeductionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Utilisateurs avec différents rôles
        self.admin_user = User.objects.create_user(
            username='admin_test',
            password='Password123!',
            role='admin'
        )
        self.comptable_user = User.objects.create_user(
            username='compta_test',
            password='Password123!',
            role='comptable'
        )
        self.commercial_user = User.objects.create_user(
            username='commercial_test',
            password='Password123!',
            role='commercial'
        )
        self.magasinier_user = User.objects.create_user(
            username='magasinier_test',
            password='Password123!',
            role='magasinier'
        )

        # Création d'une ligne de test
        self.entry1 = VatDeductionEntry.objects.create(
            order_num=1,
            fact_num="FAC-2026-001",
            designation="Planches de Chêne Massif",
            montant_ht=Decimal('10000.00'),
            montant_tva=Decimal('2000.00'),
            montant_ttc=Decimal('12000.00'),
            if_fournisseur="12345678",
            nom_fournisseur="BOIS ATLAS SARL",
            ice_fournisseur="001234567800099",
            taux=Decimal('20.00'),
            mode_paiement="Virement",
            annee=2026,
            periode=1
        )

    def test_permission_admin_and_comptable_allowed(self):
        """Admin et Comptable ont un accès complet au Relevé de déduction."""
        # Test Admin
        self.client.force_authenticate(user=self.admin_user)
        res_admin = self.client.get('/api/vat-deductions/')
        self.assertEqual(res_admin.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_admin.data), 1)

        # Test Comptable
        self.client.force_authenticate(user=self.comptable_user)
        res_compta = self.client.get('/api/vat-deductions/')
        self.assertEqual(res_compta.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_compta.data), 1)

    def test_permission_unauthorized_roles_blocked(self):
        """Commercial et Magasinier sont strictement interdits (403 Forbidden)."""
        # Test Commercial
        self.client.force_authenticate(user=self.commercial_user)
        res_comm = self.client.get('/api/vat-deductions/')
        self.assertEqual(res_comm.status_code, status.HTTP_403_FORBIDDEN)

        # Test Magasinier
        self.client.force_authenticate(user=self.magasinier_user)
        res_mag = self.client.get('/api/vat-deductions/')
        self.assertEqual(res_mag.status_code, status.HTTP_403_FORBIDDEN)

        # Test Anonyme
        self.client.logout()
        res_anon = self.client.get('/api/vat-deductions/')
        self.assertEqual(res_anon.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_summary_action(self):
        """L'action summary calcule correctement les totaux HT, TVA et TTC."""
        self.client.force_authenticate(user=self.comptable_user)
        res = self.client.get('/api/vat-deductions/summary/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['total_ht'], 10000.0)
        self.assertEqual(res.data['total_tva'], 2000.0)
        self.assertEqual(res.data['total_ttc'], 12000.0)
        self.assertEqual(res.data['raison_sociale'], 'WISSAL BOIS')
        self.assertEqual(res.data['identifiant_fiscal'], '45998838')

    def test_download_template_and_export_excel(self):
        """Vérifie la génération du template et l'export du Relevé officiel au format Excel."""
        self.client.force_authenticate(user=self.admin_user)

        # Template
        res_tmpl = self.client.get('/api/vat-deductions/download_template/')
        self.assertEqual(res_tmpl.status_code, status.HTTP_200_OK)
        self.assertIn('application/vnd.openxmlformats', res_tmpl['Content-Type'])
        wb_tmpl = openpyxl.load_workbook(io.BytesIO(res_tmpl.content))
        self.assertEqual(wb_tmpl.active.title, "Releve_Deduction_TVA")

        # Export Excel
        res_exp = self.client.get('/api/vat-deductions/export_excel/')
        self.assertEqual(res_exp.status_code, status.HTTP_200_OK)
        wb_exp = openpyxl.load_workbook(io.BytesIO(res_exp.content))
        ws = wb_exp.active
        # Vérifie les métadonnées WISSAL BOIS
        self.assertEqual(ws['C2'].value, 'WISSAL BOIS')
        self.assertEqual(ws['C3'].value, '45998838')

    def test_bulk_import_excel(self):
        """Vérifie l'importation de données selon le canevas officiel."""
        # Générer un fichier template avec openpyxl
        excel_bytes = generate_vat_deduction_template()
        upload_file = SimpleUploadedFile(
            "import_releve.xlsx",
            excel_bytes,
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )

        self.client.force_authenticate(user=self.comptable_user)
        res = self.client.post(
            '/api/vat-deductions/bulk_import/',
            {'file': upload_file, 'clear_existing': 'true'},
            format='multipart'
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'success')
        self.assertGreaterEqual(res.data['imported_count'], 2)
        # Vérifie que les données sont enregistrées en base
        self.assertEqual(VatDeductionEntry.objects.count(), res.data['imported_count'])
