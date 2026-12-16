from decimal import Decimal
from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Sum, Count, Q
from django.http import HttpResponse

from django.db import transaction
from django.core.exceptions import ValidationError

from inventory.models import Product, Warehouse, StockMovement, WarehouseStock
from inventory.services.product_bulk_importer import import_products_from_file, generate_product_excel_template
from sales.models import Quote, SalesOrder, DeliveryNote, Invoice
from hr.models import Employee, LeaveRequest, Attendance, Payroll, Claim
from accounting.models import Account, JournalEntry, VatDeductionEntry
from accounting.services.vat_deduction_importer import (
    generate_vat_deduction_excel,
    generate_vat_deduction_template,
    import_vat_deduction_from_file
)
from partners.models import Customer
from django.contrib.auth import get_user_model

from .permissions import ObjPermsOrReadOnly
from .serializers import (
    ProductSerializer, WarehouseSerializer, StockMovementSerializer, WarehouseStockSerializer, UserSerializer,
    QuoteSerializer, SalesOrderSerializer, DeliveryNoteSerializer, InvoiceSerializer,
    EmployeeSerializer, LeaveRequestSerializer, AttendanceSerializer, PayrollSerializer, ClaimSerializer,
    AccountSerializer, JournalEntrySerializer, VatDeductionEntrySerializer, CustomerSerializer
)

User = get_user_model()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'email': self.user.email,
            'department': getattr(self.user, 'department', ''),
            'role': getattr(self.user, 'role', ''),
            'phone': getattr(self.user, 'phone', ''),
            'is_staff': self.user.is_staff,
            'is_superuser': self.user.is_superuser,
        }
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


# --- RBAC PERMISSIONS HELPERS ---
SERVICE_HEAD_ROLES = {
    'achat', 'achats', 'magasinier', 'manager',
    'commercial', 'compta', 'comptable', 'responsable_service',
}
HR_STAFF_ROLES = {'admin', 'rh', 'responsable_rh'}
LEAVE_VALIDATOR_ROLES = {'admin', 'responsable_rh'}

SERVICE_DEPARTMENT_KEYWORDS = {
    'logistique': ['logist', 'magasin', 'depot', 'dépôt'],
    'achats': ['achat', 'approv'],
    'commercial': ['comm', 'vente'],
    'comptabilite': ['compta', 'financ'],
    'rh': ['rh', 'ressources humaines'],
    'production': ['prod', 'atelier', 'usine', 'decoupe', 'découpe', 'maint'],
    'direction': ['direct', 'admin'],
}


def _normalize_service_key(value):
    if not value:
        return ''
    val = str(value).strip().lower()
    if any(k in val for k in ('logist', 'magasin', 'depot', 'dépôt')):
        return 'logistique'
    if 'achat' in val or 'approv' in val:
        return 'achats'
    if 'comm' in val or 'vente' in val:
        return 'commercial'
    if 'compta' in val or 'financ' in val:
        return 'comptabilite'
    if val == 'rh' or 'ressources humaines' in val or 'responsable_rh' in val:
        return 'rh'
    if any(k in val for k in ('prod', 'atelier', 'usine', 'decoupe', 'découpe', 'maint')):
        return 'production'
    if 'direct' in val or 'admin' in val:
        return 'direction'
    return val


def _user_service_key(user):
    role = get_user_role(user)
    dept = getattr(user, 'department', '') or User.ROLE_DEPARTMENT_MAP.get(role, '')
    return _normalize_service_key(dept)


def _service_q_filter(service_key, prefix=''):
    field = f'{prefix}department'
    if service_key == 'rh':
        return Q(**{f'{field}__iexact': 'rh'}) | Q(**{f'{field}__icontains': 'ressources humaines'})
    kws = SERVICE_DEPARTMENT_KEYWORDS.get(service_key, [service_key] if service_key else [])
    q = Q()
    for kw in kws:
        q |= Q(**{f'{field}__icontains': kw})
    return q


def get_user_role(user):
    if not user or not user.is_authenticated:
        return ''
    if user.is_superuser:
        return 'admin'
    return getattr(user, 'role', '')


class RoleBasedPermission(permissions.BasePermission):
    """
    Règles de sécurité par département / type de profil :
    - Direction : lecture seule sur TOUT (SAFE_METHODS autorisées, écriture bloquée)
    - Admin : accès total partout
    - Écriture restreinte par module métier (ex: Opérateur Magasinier bloqué en écriture sur Produits, Commercial, RH, Compta)
    """
    MODULE_WRITE_ROLES = {
        'ProductViewSet': {'admin', 'achat', 'achats', 'commercial', 'vente', 'manager'},
        'CustomerViewSet': {'admin', 'commercial', 'vente', 'assistante', 'manager'},
        'QuoteViewSet': {'admin', 'commercial', 'vente', 'assistante', 'manager'},
        'SalesOrderViewSet': {'admin', 'commercial', 'vente', 'assistante', 'manager'},
        'DeliveryNoteViewSet': {'admin', 'commercial', 'vente', 'assistante', 'magasinier', 'manager'},
        'InvoiceViewSet': {'admin', 'commercial', 'vente', 'assistante', 'compta', 'comptable', 'manager'},
        'EmployeeViewSet': {'admin', 'rh', 'responsable_rh'},
        'LeaveRequestViewSet': {'admin', 'rh', 'responsable_rh'} | SERVICE_HEAD_ROLES,
        'AttendanceViewSet': {'admin', 'rh', 'responsable_rh', 'manager'},
        'PayrollViewSet': {'admin', 'rh', 'responsable_rh'},
        'ClaimViewSet': {'admin', 'rh', 'responsable_rh', 'manager'},
        'AccountViewSet': {'admin', 'compta', 'comptable'},
        'JournalEntryViewSet': {'admin', 'compta', 'comptable'},
    }

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        role = get_user_role(request.user)
        if role == 'admin' or request.user.is_superuser:
            return True
        if role == 'direction':
            return request.method in permissions.SAFE_METHODS
        if request.method in permissions.SAFE_METHODS:
            return True
        allowed_write_roles = self.MODULE_WRITE_ROLES.get(view.__class__.__name__)
        if allowed_write_roles is not None:
            return role in allowed_write_roles
        return True


class WarehousePermission(permissions.BasePermission):
    """
    Gestion des entrepôts et des stocks par dépôt :
    - Admin : création et suppression de dépôts, accès total
    - Magasinier & Commercial : consultation des dépôts et de leurs stocks, opérations de stock
    - Direction & Comptable : consultation (lecture seule)
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        role = get_user_role(request.user)
        if request.method in permissions.SAFE_METHODS:
            return True
        if getattr(view, 'action', None) in ['receive_stock', 'expedite_stock', 'adjust_stock', 'stocks']:
            return True
        return role == 'admin'


class AccountingOnlyPermission(permissions.BasePermission):
    """
    Règle stricte demandée : Seuls le Comptable et l'Administrateur ont accès
    au Relevé de Déduction de TVA (Article 112 CGI Maroc).
    Tous les autres rôles (commercial, magasinier, rh, etc.) sont systématiquement rejetés.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        role = get_user_role(request.user)
        return role in ['admin', 'comptable', 'compta']


class IsAdminUserOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        role = get_user_role(request.user)
        return role == 'admin' or request.user.is_superuser or request.user.is_staff


class StockMovementPermission(permissions.BasePermission):
    """
    Permissions pour les mouvements de stock :
    - Admin : accès total
    - Direction : lecture seule
    - Magasinier : consultation et création (réceptions, expéditions), pas de suppression
    - Si pas de rôle spécifique : utilise les permissions de groupe Django (ObjPermsOrReadOnly)
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        role = get_user_role(request.user)
        if role in ['admin', 'achat', 'achats']:
            return True
        if role == 'direction':
            return request.method in permissions.SAFE_METHODS
        if role in ['magasinier', 'commercial', 'vente', 'manager']:
            if request.method == 'DELETE':
                return False
            return True
        if role in ['compta', 'comptable', 'rh', 'responsable_rh', 'responsable_service']:
            return False
        return ObjPermsOrReadOnly().has_permission(request, view)


# --- INVENTORY VIEWSETS ---
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('-id')
    serializer_class = ProductSerializer
    permission_classes = [RoleBasedPermission]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['sku', 'name']
    ordering_fields = ['sku', 'name', 'unit_price', 'id']

    @action(detail=False, methods=['get'], url_path='download_template')
    def download_template(self, request):
        """
        Télécharge le fichier modèle Excel officiel pour l'import de produits Wissal Bois.
        """
        excel_bytes = generate_product_excel_template()
        response = HttpResponse(
            excel_bytes,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="Modele_Import_Produits_Wissal_Bois.xlsx"'
        return response

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser, JSONParser], url_path='bulk_import')
    def bulk_import(self, request):
        """
        Importation en masse sécurisée de produits depuis un fichier Excel (.xlsx) ou CSV.
        Protégé contre les injections SQL (requêtes ORM paramétrées) et les injections de formules Excel.
        """
        role = get_user_role(request.user)
        if role in ['compta', 'comptable', 'rh', 'responsable_rh', 'responsable_service', 'magasinier', 'operateur'] and not request.user.is_superuser:
            return Response(
                {"error": "Vous n'avez pas l'autorisation d'importer des produits."},
                status=status.HTTP_403_FORBIDDEN
            )

        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response(
                {"error": "Aucun fichier n'a été fourni. Veuillez sélectionner un fichier Excel (.xlsx) ou CSV."},
                status=status.HTTP_400_BAD_REQUEST
            )

        update_existing = request.data.get('update_existing', 'true')
        if isinstance(update_existing, str):
            update_existing = update_existing.lower() in ('true', '1', 'yes', 'oui')

        try:
            result = import_products_from_file(file_obj, file_obj.name, update_existing=update_existing)
            if not result.get('success', False):
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": f"Erreur lors du traitement du fichier: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )


class WarehouseViewSet(viewsets.ModelViewSet):
    queryset = Warehouse.objects.prefetch_related('stocks__product').order_by('id')
    serializer_class = WarehouseSerializer
    permission_classes = [WarehousePermission]

    @action(detail=True, methods=['get'])
    def stocks(self, request, pk=None):
        """Retourne l'inventaire complet des produits et quantités en stock pour ce dépôt."""
        warehouse = self.get_object()
        stocks = warehouse.stocks.select_related('product').all()
        serializer = WarehouseStockSerializer(stocks, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def receive_stock(self, request, pk=None):
        """
        Réception de marchandise (Entrée / IN) dans ce dépôt :
        Habilité pour Magasinier, Opérateur Magasinier & Admin.
        """
        warehouse = self.get_object()
        role = get_user_role(request.user)
        if role not in ['admin', 'magasinier', 'operateur', 'manager'] and not request.user.is_superuser:
            return Response(
                {'error': "Privilège insuffisant : Seuls le magasinier, l'opérateur magasinier et l'administrateur sont autorisés à réceptionner du stock."},
                status=status.HTTP_403_FORBIDDEN
            )
        product_id = request.data.get('product') or request.data.get('product_id')
        try:
            quantity = Decimal(str(request.data.get('quantity', '0')))
        except Exception:
            return Response({'error': "Format de quantité invalide."}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            return Response({'error': "La quantité réceptionnée doit être strictement supérieure à zéro."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            product = Product.objects.get(pk=product_id)
        except Product.DoesNotExist:
            return Response({'error': "Produit introuvable."}, status=status.HTTP_404_NOT_FOUND)

        note = request.data.get('note', f"Réception fournisseur dans {warehouse.name}")

        with transaction.atomic():
            movement = StockMovement.objects.create(
                warehouse=warehouse,
                product=product,
                movement_type=StockMovement.MovementType.IN,
                quantity=quantity,
                note=note,
                status=StockMovement.MovementStatus.PENDING
            )
            stock, _ = WarehouseStock.objects.get_or_create(
                warehouse=warehouse,
                product=product,
                defaults={'quantity': Decimal('0.00')}
            )
            pending_in = StockMovement.pending_in_for(warehouse.id, product.id)

        return Response({
            'success': True,
            'message': f"Réception de {quantity} {product.unit} de '{product.name}' enregistrée et transmise automatiquement au service Achats pour validation (le stock disponible sera crédité après validation).",
            'movement_id': movement.id,
            'received_quantity': float(quantity),
            'new_stock_quantity': float(stock.quantity),
            'pending_in_quantity': float(pending_in),
            'stock': WarehouseStockSerializer(stock, context={'request': request}).data
        })

    @action(detail=True, methods=['post'])
    def expedite_stock(self, request, pk=None):
        """
        Expédition de marchandise (Sortie / OUT) depuis ce dépôt :
        Habilité pour Magasinier, Commercial & Admin.
        L'Opérateur Magasinier ne peut pas effectuer d'expédition.
        Vérifie de façon atomique (select_for_update) la disponibilité effective du stock dans ce dépôt pour éviter les stocks négatifs.
        """
        warehouse = self.get_object()
        role = get_user_role(request.user)
        if role not in ['admin', 'magasinier', 'commercial', 'vente', 'manager'] and not request.user.is_superuser:
            return Response(
                {'error': "Privilège insuffisant : L'Opérateur Magasinier et les profils non logistiques/commerciaux ne sont pas autorisés à expédier du stock."},
                status=status.HTTP_403_FORBIDDEN
            )
        product_id = request.data.get('product') or request.data.get('product_id')
        try:
            quantity = Decimal(str(request.data.get('quantity', '0')))
        except Exception:
            return Response({'error': "Format de quantité invalide."}, status=status.HTTP_400_BAD_REQUEST)

        if quantity <= 0:
            return Response({'error': "La quantité expédiée doit être strictement supérieure à zéro."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            product = Product.objects.get(pk=product_id)
        except Product.DoesNotExist:
            return Response({'error': "Produit introuvable."}, status=status.HTTP_404_NOT_FOUND)

        destination = request.data.get('destination', 'Client Direct')
        user_note = request.data.get('note', '')
        full_note = f"Expédition vers {destination}" + (f" | {user_note}" if user_note else "")

        try:
            with transaction.atomic():
                stock, _ = WarehouseStock.objects.select_for_update().get_or_create(
                    warehouse=warehouse,
                    product=product,
                    defaults={'quantity': Decimal('0.00')}
                )
                available = stock.quantity
                if available < quantity:
                    return Response({
                        'error': f"Stock insuffisant dans l'entrepôt '{warehouse.name}' pour le produit '{product.name}'. "
                                 f"Stock disponible : {available} {product.unit}, quantité requise pour expédition : {quantity} {product.unit}."
                    }, status=status.HTTP_400_BAD_REQUEST)

                movement = StockMovement.objects.create(
                    warehouse=warehouse,
                    product=product,
                    movement_type=StockMovement.MovementType.OUT,
                    quantity=quantity,
                    note=full_note,
                    status=StockMovement.MovementStatus.PENDING
                )
                stock.refresh_from_db()
        except ValidationError as e:
            msg = '; '.join(e.messages) if hasattr(e, 'messages') else str(e)
            return Response({'error': msg}, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'success': True,
            'message': f"Expédition de {quantity} {product.unit} de '{product.name}' enregistrée en attente de validation depuis {warehouse.name} vers {destination} (stock réservé).",
            'movement_id': movement.id,
            'new_stock_quantity': float(stock.quantity),
            'stock': WarehouseStockSerializer(stock, context={'request': request}).data
        })


class StockMovementViewSet(viewsets.ModelViewSet):
    queryset = StockMovement.objects.select_related('product', 'warehouse').order_by('-created_at')
    serializer_class = StockMovementSerializer
    permission_classes = [StockMovementPermission]

    def create(self, request, *args, **kwargs):
        try:
            data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
            mov_type = data.get('movement_type')
            if mov_type in [StockMovement.MovementType.IN, StockMovement.MovementType.OUT]:
                # Tout mouvement créé (Entrée IN ou Sortie OUT), quel que soit le compte (y compris Admin),
                # démarre toujours au statut PENDING et passe par la fenêtre Validation.
                data['status'] = StockMovement.MovementStatus.PENDING
            serializer = self.get_serializer(data=data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        except ValidationError as e:
            msg = '; '.join(e.messages) if hasattr(e, 'messages') else str(e)
            return Response({'error': msg}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        try:
            if 'status' in request.data:
                new_status = request.data.get('status')
                role = get_user_role(request.user)
                is_validator = role in ['achat', 'achats', 'admin'] or request.user.is_superuser
                instance = self.get_object()
                if new_status != instance.status and (
                    not is_validator
                    and new_status in [StockMovement.MovementStatus.VALIDATED, StockMovement.MovementStatus.REJECTED]
                ):
                    return Response(
                        {'error': "Privilège insuffisant : La main pour valider ou rejeter les mouvements appartient exclusivement au service Achats."},
                        status=status.HTTP_403_FORBIDDEN,
                    )
            return super().update(request, *args, **kwargs)
        except ValidationError as e:
            msg = '; '.join(e.messages) if hasattr(e, 'messages') else str(e)
            return Response({'error': msg}, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ValidationError as e:
            msg = '; '.join(e.messages) if hasattr(e, 'messages') else str(e)
            return Response({'error': msg}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """
        Mise à jour du statut d'une réception ou expédition (Commercial > Validation des Flux) :
        - La main pour la validation définitive (VALIDATED) ou le rejet (REJECTED) appartient exclusivement au service ACHATS (et ADMIN).
        - StockMovement.save() applique atomiquement la variation exacte sur WarehouseStock (sans dérive sur transitions multiples).
        """
        from django.utils import timezone
        movement = self.get_object()
        new_status = request.data.get('status')
        status_note = request.data.get('status_note', request.data.get('note', ''))

        valid_statuses = [
            StockMovement.MovementStatus.PENDING,
            StockMovement.MovementStatus.VALIDATED,
            StockMovement.MovementStatus.REJECTED
        ]
        if new_status not in valid_statuses:
            return Response({'error': f"Statut invalide. Choix possibles : {valid_statuses}"}, status=status.HTTP_400_BAD_REQUEST)

        role = get_user_role(request.user)
        is_authorized = role in ['achat', 'achats', 'admin'] or request.user.is_superuser

        if new_status in [StockMovement.MovementStatus.VALIDATED, StockMovement.MovementStatus.REJECTED]:
            if not is_authorized:
                return Response({
                    'error': "Privilège insuffisant : La main pour valider ou rejeter les mouvements dans Validation des Flux appartient exclusivement au service Achats (et à l'Administrateur)."
                }, status=status.HTTP_403_FORBIDDEN)

        try:
            with transaction.atomic():
                movement = StockMovement.objects.select_for_update().get(pk=movement.pk)
                movement.status = new_status
                if status_note:
                    movement.status_note = status_note

                if is_authorized and new_status in [StockMovement.MovementStatus.VALIDATED, StockMovement.MovementStatus.REJECTED]:
                    movement.validated_by = request.user
                    movement.validated_at = timezone.now()

                movement.save()

                stock, _ = WarehouseStock.objects.get_or_create(
                    warehouse=movement.warehouse,
                    product=movement.product,
                    defaults={'quantity': Decimal('0.00')}
                )
                pending_in = StockMovement.pending_in_for(movement.warehouse_id, movement.product_id)

            serializer = self.get_serializer(movement)
            status_label = dict(StockMovement.MovementStatus.choices).get(new_status, new_status)
            return Response({
                'success': True,
                'message': f"Statut du mouvement #{movement.id} mis à jour avec succès : {status_label}.",
                'movement': serializer.data,
                'new_stock_quantity': float(stock.quantity),
                'pending_in_quantity': float(pending_in),
                'stock': WarehouseStockSerializer(stock, context={'request': request}).data,
            })
        except ValidationError as e:
            msg = '; '.join(e.messages) if hasattr(e, 'messages') else str(e)
            return Response({'error': msg}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action == 'me':
            return [permissions.IsAuthenticated()]
        return [IsAdminUserOrReadOnly()]

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)


# --- PARTNERS & COMMERCIAL VIEWSETS ---
class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all().order_by('name')
    serializer_class = CustomerSerializer
    permission_classes = [RoleBasedPermission]


class QuoteViewSet(viewsets.ModelViewSet):
    queryset = Quote.objects.select_related('customer').order_by('-created_at')
    serializer_class = QuoteSerializer
    permission_classes = [RoleBasedPermission]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def create(self, request, *args, **kwargs):
        quote_number = request.data.get('quote_number', '')
        if isinstance(quote_number, str):
            quote_number = quote_number.strip()
        if quote_number:
            existing = Quote.objects.filter(quote_number=quote_number).first()
            if existing:
                serializer = self.get_serializer(existing, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                serializer.save()
                return Response(serializer.data, status=status.HTTP_200_OK)
        return super().create(request, *args, **kwargs)


class SalesOrderViewSet(viewsets.ModelViewSet):
    queryset = SalesOrder.objects.select_related('customer').order_by('-created_at')
    serializer_class = SalesOrderSerializer
    permission_classes = [RoleBasedPermission]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def create(self, request, *args, **kwargs):
        order_number = request.data.get('order_number', '')
        if isinstance(order_number, str):
            order_number = order_number.strip()
        if order_number:
            existing = SalesOrder.objects.filter(order_number=order_number).first()
            if existing:
                serializer = self.get_serializer(existing, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                serializer.save()
                return Response(serializer.data, status=status.HTTP_200_OK)
        return super().create(request, *args, **kwargs)


class DeliveryNoteViewSet(viewsets.ModelViewSet):
    queryset = DeliveryNote.objects.select_related('order', 'warehouse').order_by('-issue_date')
    serializer_class = DeliveryNoteSerializer
    permission_classes = [RoleBasedPermission]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def create(self, request, *args, **kwargs):
        delivery_number = request.data.get('delivery_number', '')
        if isinstance(delivery_number, str):
            delivery_number = delivery_number.strip()
        try:
            with transaction.atomic():
                if delivery_number:
                    existing = DeliveryNote.objects.filter(delivery_number=delivery_number).first()
                    if existing:
                        serializer = self.get_serializer(existing, data=request.data, partial=True)
                        serializer.is_valid(raise_exception=True)
                        instance = serializer.save()
                        self._process_delivery_stock(instance, request.data.get('warehouse'))
                        return Response(serializer.data, status=status.HTTP_200_OK)

                serializer = self.get_serializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                instance = serializer.save()
                self._process_delivery_stock(instance, request.data.get('warehouse'))
                return Response(serializer.data, status=status.HTTP_201_CREATED)
        except ValidationError as e:
            msg = '; '.join(e.messages) if hasattr(e, 'messages') else str(e)
            return Response({'error': msg}, status=status.HTTP_400_BAD_REQUEST)
        except Warehouse.DoesNotExist:
            return Response({'error': "Entrepôt introuvable pour le bon de livraison."}, status=status.HTTP_400_BAD_REQUEST)

    def _process_delivery_stock(self, bl, warehouse_id):
        if not warehouse_id:
            return
        wh = Warehouse.objects.get(pk=warehouse_id)
        if not bl.warehouse:
            bl.warehouse = wh
            bl.warehouse_name = wh.name
            bl.save(update_fields=['warehouse', 'warehouse_name'])

        items = bl.items_detail or []
        if isinstance(items, str):
            import json
            items = json.loads(items)

        for idx, item in enumerate(items, start=1):
            sku = item.get('sku', '')
            desig = item.get('designation', '')
            qty_raw = item.get('quantity', 0)
            try:
                qty = Decimal(str(qty_raw))
            except Exception:
                continue
            if qty <= 0:
                continue

            prod = None
            if sku:
                prod = Product.objects.filter(sku=sku).first()
            if not prod and desig:
                prod = Product.objects.filter(name__icontains=desig[:30]).first()

            if prod:
                note = f"Expédition automatique BL {bl.delivery_number} - Client: {bl.customer_name or 'Client'}"
                if not StockMovement.objects.filter(warehouse=wh, product=prod, note=note).exists():
                    StockMovement.objects.create(
                        warehouse=wh,
                        product=prod,
                        movement_type=StockMovement.MovementType.OUT,
                        quantity=qty,
                        note=note,
                        status=StockMovement.MovementStatus.PENDING
                    )


class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.select_related('order', 'delivery_note').order_by('-issue_date')
    serializer_class = InvoiceSerializer
    permission_classes = [RoleBasedPermission]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def create(self, request, *args, **kwargs):
        # Vérification si une facture avec ce numéro existe déjà (Upsert automatique)
        invoice_number = request.data.get('invoice_number', '')
        if isinstance(invoice_number, str):
            invoice_number = invoice_number.strip()
        if invoice_number:
            existing = Invoice.objects.filter(invoice_number=invoice_number).first()
            if existing:
                serializer = self.get_serializer(existing, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                serializer.save()
                return Response(serializer.data, status=status.HTTP_200_OK)

        return super().create(request, *args, **kwargs)

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def extract_document(self, request):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': 'Aucun fichier fourni pour l\'extraction'}, status=status.HTTP_400_BAD_REQUEST)
        
        from sales.services.extractor import extract_text_from_file, parse_invoice_data_from_text
        try:
            raw_text = extract_text_from_file(file_obj, file_obj.name)
            extracted_data = parse_invoice_data_from_text(raw_text)
            return Response({
                'success': True,
                'filename': file_obj.name,
                'extracted_data': extracted_data,
                'raw_text_sample': raw_text[:500] if raw_text else ''
            })
        except Exception as e:
            return Response({
                'success': False,
                'error': f"Erreur lors de l'analyse OCR du document: {str(e)}"
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def upload_pdf(self, request, pk=None):
        invoice = self.get_object()
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': 'Aucun fichier fourni'}, status=status.HTTP_400_BAD_REQUEST)
        invoice.scanned_file = file_obj
        invoice.is_imported = True
        invoice.save()
        return Response(self.get_serializer(invoice).data)

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def extract_bank_statement(self, request):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': 'Aucun relevé bancaire fourni'}, status=status.HTTP_400_BAD_REQUEST)

        from sales.services.extractor import extract_text_from_file
        from sales.services.bank_statement_extractor import parse_bank_statement_from_text, match_transactions_with_invoices

        try:
            raw_text = extract_text_from_file(file_obj, file_obj.name)
            transactions = parse_bank_statement_from_text(raw_text)
            unpaid_invoices = Invoice.objects.filter(is_paid=False).order_by('-issue_date')
            match_data = match_transactions_with_invoices(transactions, unpaid_invoices)

            return Response({
                'success': True,
                'filename': file_obj.name,
                'total_transactions': len(transactions),
                'matched_transactions': match_data['matched_transactions'],
                'all_unpaid_invoices': match_data['all_unpaid_invoices'],
                'raw_text_sample': raw_text[:500] if raw_text else ''
            })
        except Exception as e:
            return Response({
                'success': False,
                'error': f"Erreur lors de l'analyse du relevé bancaire: {str(e)}"
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['post'], parser_classes=[JSONParser, FormParser, MultiPartParser])
    def reconcile_bank_statement(self, request):
        """
        Valide le lettrage / rapprochement bancaire :
        Prend la liste des factures validées manuellement par l'utilisateur et les marque comme payées.
        """
        reconciliations = request.data.get('reconciliations', [])
        if not reconciliations:
            return Response({'error': 'Aucun rapprochement fourni'}, status=status.HTTP_400_BAD_REQUEST)

        updated_invoices = []
        for item in reconciliations:
            inv_id = item.get('invoice_id')
            if not inv_id:
                continue
            inv = Invoice.objects.filter(id=inv_id).first()
            if inv:
                inv.is_paid = True
                inv.save(update_fields=['is_paid'])
                updated_invoices.append(self.get_serializer(inv).data)

        return Response({
            'success': True,
            'message': f"{len(updated_invoices)} facture(s) lettrée(s) et marquée(s) comme payée(s) avec succès.",
            'reconciled_count': len(updated_invoices),
            'updated_invoices': updated_invoices
        })


# --- RESSOURCES HUMAINES (RH) VIEWSETS ---
class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = Employee.objects.all().order_by('-id')
    serializer_class = EmployeeSerializer
    permission_classes = [RoleBasedPermission]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        role = get_user_role(user)
        if user.is_superuser or role in HR_STAFF_ROLES or role == 'direction':
            return qs
        if role in SERVICE_HEAD_ROLES:
            svc = _user_service_key(user)
            if svc:
                return qs.filter(_service_q_filter(svc))
        return qs.none()

    def list(self, request, *args, **kwargs):
        # Suppression automatique des profils mis en arrêt depuis >= 1 mois (30 jours)
        Employee.purge_expired_deactivated()
        return super().list(request, *args, **kwargs)

    @action(detail=True, methods=['post'])
    def suspend(self, request, pk=None):
        """Met un collaborateur en arrêt avec suppression automatique programmée à +1 mois (30 jours)."""
        role = get_user_role(request.user)
        if not request.user.is_superuser and role not in HR_STAFF_ROLES:
            return Response(
                {'error': "Privilège insuffisant : Seul le service RH ou l'Administrateur peut mettre un collaborateur en arrêt."},
                status=status.HTTP_403_FORBIDDEN,
            )
        employee = self.get_object()
        employee.is_active = False
        employee.save()
        return Response({
            'success': True,
            'message': (
                f"Collaborateur {employee.first_name} {employee.last_name} ({employee.matricule}) mis en arrêt. "
                f"Suppression automatique prévue dans {Employee.AUTO_DELETE_AFTER_DAYS} jours."
            ),
            'employee': self.get_serializer(employee).data,
        })

    @action(detail=True, methods=['post'])
    def reactivate(self, request, pk=None):
        """Réactive un collaborateur mis en arrêt et annule la suppression programmée."""
        role = get_user_role(request.user)
        if not request.user.is_superuser and role not in HR_STAFF_ROLES:
            return Response(
                {'error': "Privilège insuffisant : Seul le service RH ou l'Administrateur peut réactiver un collaborateur."},
                status=status.HTTP_403_FORBIDDEN,
            )
        employee = self.get_object()
        employee.is_active = True
        employee.save()
        return Response({
            'success': True,
            'message': f"Collaborateur {employee.first_name} {employee.last_name} ({employee.matricule}) réactivé.",
            'employee': self.get_serializer(employee).data,
        })


class LeaveRequestViewSet(viewsets.ModelViewSet):
    queryset = LeaveRequest.objects.select_related('employee', 'requested_by', 'validated_by').order_by('-created_at')
    serializer_class = LeaveRequestSerializer
    permission_classes = [RoleBasedPermission]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        role = get_user_role(user)
        if user.is_superuser or role in HR_STAFF_ROLES or role == 'direction':
            return qs
        if role in SERVICE_HEAD_ROLES:
            svc = _user_service_key(user)
            if svc:
                return qs.filter(_service_q_filter(svc, prefix='employee__'))
        return qs.none()

    def create(self, request, *args, **kwargs):
        data = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        role = get_user_role(request.user)
        emp_id = data.get('employee')
        try:
            emp = Employee.objects.get(pk=emp_id)
        except Exception:
            return Response({'error': "Employé introuvable."}, status=status.HTTP_400_BAD_REQUEST)

        # Contrôle de périmètre service : un responsable de service ne peut soumettre un congé que pour son service
        if not request.user.is_superuser and role not in HR_STAFF_ROLES:
            user_svc = _user_service_key(request.user)
            emp_svc = _normalize_service_key(emp.department)
            if not user_svc or user_svc != emp_svc:
                return Response(
                    {
                        'error': (
                            f"Privilège insuffisant : En tant que responsable du service '{user_svc or request.user.department}', "
                            f"vous ne pouvez soumettre des demandes de congé que pour les collaborateurs de votre service "
                            f"(collaborateur sélectionné : {emp.department})."
                        )
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )

        # Toute nouvelle demande démarre obligatoirement en statut PENDING ('en_attente')
        data['status'] = LeaveRequest.Status.PENDING
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        start_date = serializer.validated_data.get('start_date')
        end_date = serializer.validated_data.get('end_date')
        if start_date and end_date and end_date < start_date:
            return Response(
                {'error': "La date de fin ne peut pas être antérieure à la date de début."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        days_count = serializer.validated_data.get('days_count')
        if (not days_count or days_count < 1) and start_date and end_date:
            days_count = (end_date - start_date).days + 1

        instance = serializer.save(
            requested_by=request.user,
            status=LeaveRequest.Status.PENDING,
            days_count=days_count or 1,
        )
        out = self.get_serializer(instance).data
        return Response(out, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        role = get_user_role(request.user)
        new_status = request.data.get('status')
        if new_status is not None and new_status != instance.status:
            if not request.user.is_superuser and role not in LEAVE_VALIDATOR_ROLES:
                return Response(
                    {
                        'error': (
                            "Privilège insuffisant : Seul le Responsable RH (ou l'Administrateur) est habilité à "
                            "valider ou refuser les demandes de congés."
                        )
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )
        return super().update(request, *args, **kwargs)

    @action(detail=True, methods=['post'])
    def decide(self, request, pk=None):
        """
        Décision finale sur une demande de congé :
        Exclusivement réservée au Responsable RH (`responsable_rh`) et à l'Administrateur (`admin`).
        Le profil HR standard (`rh`) et les responsables de services ne peuvent PAS valider ni refuser.
        """
        from django.utils import timezone
        role = get_user_role(request.user)
        if not request.user.is_superuser and role not in LEAVE_VALIDATOR_ROLES:
            return Response(
                {
                    'error': (
                        "Privilège insuffisant : Seul le Responsable RH (et l'Administrateur) est habilité à "
                        "accorder ou refuser les demandes de congés. Le profil RH standard ne dispose pas de ce droit."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        leave = self.get_object()

        new_status = request.data.get('status')
        valid_statuses = [
            LeaveRequest.Status.PENDING,
            LeaveRequest.Status.APPROVED,
            LeaveRequest.Status.REJECTED,
        ]
        if new_status not in valid_statuses:
            return Response(
                {'error': f"Statut invalide. Choix possibles : {valid_statuses}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        decision_note = request.data.get('decision_note', request.data.get('note', ''))
        leave.status = new_status
        if decision_note:
            leave.decision_note = decision_note
        if new_status in [LeaveRequest.Status.APPROVED, LeaveRequest.Status.REJECTED]:
            leave.validated_by = request.user
            leave.validated_at = timezone.now()
        else:
            leave.validated_by = None
            leave.validated_at = None
        leave.save()

        status_label = leave.get_status_display()
        return Response({
            'success': True,
            'message': f"Demande de congé #{leave.id} ({leave.employee.first_name} {leave.employee.last_name}) mise à jour : {status_label}.",
            'leave': self.get_serializer(leave).data,
        })

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Alias vers `decide` pour cohérence des appels API de validation."""
        return self.decide(request, pk=pk)


class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.select_related('employee').order_by('-date')
    serializer_class = AttendanceSerializer
    permission_classes = [RoleBasedPermission]


class PayrollViewSet(viewsets.ModelViewSet):
    queryset = Payroll.objects.select_related('employee').order_by('-id')
    serializer_class = PayrollSerializer
    permission_classes = [RoleBasedPermission]


class ClaimViewSet(viewsets.ModelViewSet):
    queryset = Claim.objects.select_related('employee').order_by('-created_at')
    serializer_class = ClaimSerializer
    permission_classes = [RoleBasedPermission]


# --- COMPTABILITÉ VIEWSETS ---
class AccountViewSet(viewsets.ModelViewSet):
    queryset = Account.objects.all().order_by('code')
    serializer_class = AccountSerializer
    permission_classes = [RoleBasedPermission]


class JournalEntryViewSet(viewsets.ModelViewSet):
    queryset = JournalEntry.objects.prefetch_related('lines__account').order_by('-date')
    serializer_class = JournalEntrySerializer
    permission_classes = [RoleBasedPermission]


class VatDeductionViewSet(viewsets.ModelViewSet):
    """
    Gestion du Relevé de Déduction TVA (Article 112 CGI Maroc / Réf ADC080F-15E).
    Accessible exclusivement au Comptable et à l'Admin.
    """
    queryset = VatDeductionEntry.objects.all().order_by('order_num', 'id')
    serializer_class = VatDeductionEntrySerializer
    permission_classes = [AccountingOnlyPermission]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['fact_num', 'designation', 'nom_fournisseur', 'ice_fournisseur', 'if_fournisseur']
    ordering_fields = ['order_num', 'fact_num', 'montant_ht', 'montant_tva', 'montant_ttc', 'date_facture', 'date_paiement']

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Retourne les totaux consolidés (HT, TVA, TTC, nombre de lignes)."""
        qs = self.filter_queryset(self.get_queryset())
        total_ht = qs.aggregate(s=Sum('montant_ht'))['s'] or Decimal('0.00')
        total_tva = qs.aggregate(s=Sum('montant_tva'))['s'] or Decimal('0.00')
        total_ttc = qs.aggregate(s=Sum('montant_ttc'))['s'] or Decimal('0.00')
        return Response({
            'count': qs.count(),
            'total_ht': float(total_ht),
            'total_tva': float(total_tva),
            'total_ttc': float(total_ttc),
            'raison_sociale': 'WISSAL BOIS',
            'identifiant_fiscal': '45998838',
            'annee': 2026,
            'periode': 1,
            'regime': 1
        })

    @action(detail=False, methods=['get'])
    def download_template(self, request):
        """Télécharge le modèle officiel Excel (.xlsx) conforme au canevas DGI."""
        excel_bytes = generate_vat_deduction_template()
        response = HttpResponse(
            excel_bytes,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="Canevas_Releve_Deduction_TVA_WissalBois.xlsx"'
        return response

    @action(detail=False, methods=['get'])
    def export_excel(self, request):
        """Exporte le Relevé de déduction actuel au format officiel Excel (.xlsx)."""
        qs = self.filter_queryset(self.get_queryset())
        excel_bytes = generate_vat_deduction_excel(entries=qs)
        response = HttpResponse(
            excel_bytes,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="Releve_Deduction_TVA_Article_112_CGI.xlsx"'
        return response

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def bulk_import(self, request):
        """Importe un fichier Excel ou CSV selon le canevas officiel."""
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': "Aucun fichier n'a été fourni."}, status=status.HTTP_400_BAD_REQUEST)

        clear_existing = str(request.data.get('clear_existing', 'false')).lower() in ('true', '1')
        annee = int(request.data.get('annee', 2026))
        periode = int(request.data.get('periode', 1))

        result = import_vat_deduction_from_file(
            file_obj=file_obj,
            clear_existing=clear_existing,
            annee=annee,
            periode=periode
        )

        if result.get('status') == 'error':
            return Response(result, status=status.HTTP_400_BAD_REQUEST)

        return Response(result, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def clear_all(self, request):
        """Supprime l'ensemble des lignes du relevé."""
        count, _ = VatDeductionEntry.objects.all().delete()
        return Response({'status': 'success', 'deleted_count': count})


# --- DASHBOARD STRATÉGIQUE & KPIS DIRECTION ---
class DashboardStatsViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        from collections import defaultdict

        total_ca = Invoice.objects.aggregate(total=Sum('total'))['total'] or Decimal('0.00')
        ca_encaisse = Invoice.objects.filter(is_paid=True).aggregate(total=Sum('total'))['total'] or Decimal('0.00')
        ca_en_attente = total_ca - ca_encaisse

        total_orders_val = SalesOrder.objects.aggregate(total=Sum('total'))['total'] or Decimal('0.00')
        count_orders = SalesOrder.objects.count()
        count_quotes = Quote.objects.count()
        count_invoices = Invoice.objects.count()
        accepted_quotes = Quote.objects.filter(status__in=[Quote.Status.ACCEPTED, Quote.Status.CONVERTED]).count()
        quote_conversion_pct = round((accepted_quotes / count_quotes) * 100, 1) if count_quotes > 0 else 0.0
        ca_recovery_pct = round((float(ca_encaisse) / float(total_ca)) * 100, 1) if total_ca > 0 else 0.0

        total_payroll = Payroll.objects.aggregate(total=Sum('net_salary'))['total'] or Decimal('0.00')
        count_employees = Employee.objects.filter(is_active=True).count()

        count_products = Product.objects.count()
        count_warehouses = Warehouse.objects.count()
        count_movements = StockMovement.objects.count()

        # --- Produits les plus demandés (basé sur sorties OUT non rejetées) ---
        active_out_qs = StockMovement.objects.filter(
            movement_type=StockMovement.MovementType.OUT
        ).exclude(status=StockMovement.MovementStatus.REJECTED)

        out_by_product = {}
        for row in active_out_qs.values('product_id').annotate(
            total_qty=Sum('quantity'),
            out_count=Count('id'),
        ):
            out_by_product[row['product_id']] = {
                'qty': row['total_qty'] or Decimal('0.00'),
                'count': row['out_count'] or 0,
            }

        stock_by_product = defaultdict(Decimal)
        stock_val_by_product = defaultdict(Decimal)
        warehouse_totals = defaultdict(lambda: {'qty': Decimal('0.00'), 'value': Decimal('0.00'), 'refs': 0})
        total_stock_value = Decimal('0.00')

        for ws in WarehouseStock.objects.select_related('warehouse', 'product').all():
            q = ws.quantity or Decimal('0.00')
            val = q * (ws.product.unit_price or Decimal('0.00'))
            stock_by_product[ws.product_id] += q
            stock_val_by_product[ws.product_id] += val
            total_stock_value += val
            warehouse_totals[ws.warehouse_id]['qty'] += q
            warehouse_totals[ws.warehouse_id]['value'] += val
            if q > 0:
                warehouse_totals[ws.warehouse_id]['refs'] += 1

        top_demanded_products = []
        low_stock_count = 0
        out_of_stock_count = 0
        max_demanded_qty = Decimal('0.00')
        max_demand_val = Decimal('0.00')

        for prod in Product.objects.all().order_by('id'):
            curr_stock = stock_by_product[prod.id]
            if curr_stock <= 0:
                out_of_stock_count += 1
            elif curr_stock <= 10:
                low_stock_count += 1

            demand_info = out_by_product.get(prod.id, {'qty': Decimal('0.00'), 'count': 0})
            d_qty = demand_info['qty']
            d_val = d_qty * (prod.unit_price or Decimal('0.00'))
            if d_qty > max_demanded_qty:
                max_demanded_qty = d_qty
            if d_val > max_demand_val:
                max_demand_val = d_val

            top_demanded_products.append({
                'id': prod.id,
                'sku': prod.sku,
                'name': prod.name,
                'unit': prod.unit,
                'unit_price': float(prod.unit_price or 0),
                'demanded_quantity': float(d_qty),
                'shipments_count': demand_info['count'],
                'demand_value': float(d_val),
                'current_stock': float(curr_stock),
                'stock_value': float(stock_val_by_product[prod.id]),
            })

        top_demanded_products.sort(key=lambda item: (item['demanded_quantity'], item['shipments_count']), reverse=True)
        for item in top_demanded_products:
            item['qty_ratio_pct'] = round((item['demanded_quantity'] / float(max_demanded_qty)) * 100, 1) if max_demanded_qty > 0 else 0.0
            item['value_ratio_pct'] = round((item['demand_value'] / float(max_demand_val)) * 100, 1) if max_demand_val > 0 else 0.0

        # --- KPIs Supply Chain ---
        in_qs = StockMovement.objects.filter(movement_type=StockMovement.MovementType.IN)
        out_qs = StockMovement.objects.filter(movement_type=StockMovement.MovementType.OUT)
        validated_movs = StockMovement.objects.filter(status=StockMovement.MovementStatus.VALIDATED).count()
        rejected_movs = StockMovement.objects.filter(status=StockMovement.MovementStatus.REJECTED).count()
        pending_movs = StockMovement.objects.filter(status=StockMovement.MovementStatus.PENDING).count()
        decided_movs = validated_movs + rejected_movs
        conformity_rate_pct = round((validated_movs / decided_movs) * 100, 1) if decided_movs > 0 else 100.0

        in_by_wh = dict(in_qs.exclude(status=StockMovement.MovementStatus.REJECTED).values_list('warehouse_id').annotate(c=Count('id')))
        out_by_wh = dict(out_qs.exclude(status=StockMovement.MovementStatus.REJECTED).values_list('warehouse_id').annotate(c=Count('id')))

        warehouse_breakdown = []
        for wh in Warehouse.objects.all().order_by('id'):
            wt = warehouse_totals[wh.id]
            val_float = float(wt['value'])
            share_pct = round((val_float / float(total_stock_value)) * 100, 1) if total_stock_value > 0 else 0.0
            warehouse_breakdown.append({
                'id': wh.id,
                'name': wh.name,
                'location': wh.location,
                'active_products': wt['refs'],
                'total_quantity': float(wt['qty']),
                'stock_value': val_float,
                'share_pct': share_pct,
                'in_count': in_by_wh.get(wh.id, 0),
                'out_count': out_by_wh.get(wh.id, 0),
            })

        # --- KPIs Transport & Livraisons ---
        total_deliveries = DeliveryNote.objects.count()
        delivered_count = DeliveryNote.objects.filter(status='livre').count()
        in_transit_count = DeliveryNote.objects.filter(status='en_transit').count()
        preparing_count = DeliveryNote.objects.filter(status='en_preparation').count()
        delivery_completion_rate_pct = round((delivered_count / total_deliveries) * 100, 1) if total_deliveries > 0 else 0.0

        dest_counts = defaultdict(lambda: {'trips': 0, 'quantity': Decimal('0.00')})
        for bl in DeliveryNote.objects.all():
            dest_name = (bl.destination or '').strip()
            if dest_name:
                dest_counts[dest_name]['trips'] += 1
        for mov in active_out_qs.only('note', 'quantity'):
            note = (mov.note or '').strip()
            dest_label = ''
            if 'Expédition vers ' in note:
                dest_label = note.split('Expédition vers ', 1)[1].split('|', 1)[0].strip()
            elif note.startswith('Dest:'):
                dest_label = note.split('Dest:', 1)[1].split('|', 1)[0].strip()
            elif ' - Client: ' in note:
                dest_label = note.split(' - Client: ', 1)[1].strip()
            if dest_label:
                dest_counts[dest_label]['trips'] += 1
                dest_counts[dest_label]['quantity'] += (mov.quantity or Decimal('0.00'))

        top_destinations = [
            {'destination': name, 'trips_count': info['trips'], 'quantity': float(info['quantity'])}
            for name, info in sorted(dest_counts.items(), key=lambda x: (x[1]['trips'], x[1]['quantity']), reverse=True)[:5]
        ]

        return Response({
            'chiffre_affaires': {
                'total_facture_ttc': float(total_ca),
                'total_encaisse_ttc': float(ca_encaisse),
                'total_en_attente_ttc': float(ca_en_attente),
                'total_commandes_val': float(total_orders_val),
                'taux_recouvrement_pct': ca_recovery_pct,
            },
            'statistiques_commerciales': {
                'total_devis': count_quotes,
                'total_bons_commande': count_orders,
                'total_factures': count_invoices,
                'taux_conversion_devis_pct': quote_conversion_pct,
            },
            'ressources_humaines': {
                'total_employes_actifs': count_employees,
                'masse_salariale_mensuelle': float(total_payroll),
            },
            'logistique_stock': {
                'total_references': count_products,
                'total_sites_depots': count_warehouses,
                'total_mouvements': count_movements,
            },
            'top_demanded_products': top_demanded_products[:6],
            'supply_chain': {
                'total_stock_value': float(total_stock_value),
                'total_receptions_in': in_qs.count(),
                'total_expeditions_out': out_qs.count(),
                'active_dispatches_out': active_out_qs.count(),
                'pending_validations': pending_movs,
                'validated_movements': validated_movs,
                'rejected_movements': rejected_movs,
                'conformity_rate_pct': conformity_rate_pct,
                'low_stock_count': low_stock_count,
                'out_of_stock_count': out_of_stock_count,
                'warehouse_breakdown': warehouse_breakdown,
            },
            'transport': {
                'total_deliveries': total_deliveries,
                'delivered_count': delivered_count,
                'in_transit_count': in_transit_count,
                'preparing_count': preparing_count,
                'delivery_completion_rate_pct': delivery_completion_rate_pct,
                'pending_dispatches': out_qs.filter(status=StockMovement.MovementStatus.PENDING).count(),
                'validated_dispatches': out_qs.filter(status=StockMovement.MovementStatus.VALIDATED).count(),
                'top_destinations': top_destinations,
            },
        })
