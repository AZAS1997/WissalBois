from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from inventory.models import StockMovement, WarehouseStock


class Command(BaseCommand):
    help = (
        "Audite et recalcule de façon déterministe les soldes WarehouseStock "
        "à partir des mouvements valides (StockMovement)."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            '--apply',
            action='store_true',
            help="Applique les corrections calculées en base de données.",
        )
        parser.add_argument(
            '--reject-overdrawn-pending-out',
            action='store_true',
            help=(
                "Marque comme REJECTED les sorties (OUT) en statut PENDING qui provoquent "
                "un solde négatif lors du recalcul (ex: créées sur un ancien stock double-compté)."
            ),
        )

    def handle(self, *args, **options):
        apply_changes = options['apply']
        reject_pending_out = options['reject_overdrawn_pending_out']

        keys = sorted(
            set(StockMovement.objects.values_list('warehouse_id', 'product_id'))
            | set(WarehouseStock.objects.values_list('warehouse_id', 'product_id'))
        )

        with transaction.atomic():
            for wh_id, prod_id in keys:
                ws = WarehouseStock.objects.select_for_update().filter(
                    warehouse_id=wh_id, product_id=prod_id
                ).first()
                current_qty = ws.quantity if ws else Decimal('0.00')
                expected = WarehouseStock.compute_ledger_quantity(wh_id, prod_id)

                if expected < Decimal('0.00') and reject_pending_out:
                    pending_outs = list(
                        StockMovement.objects.select_for_update()
                        .filter(
                            warehouse_id=wh_id,
                            product_id=prod_id,
                            movement_type=StockMovement.MovementType.OUT,
                            status=StockMovement.MovementStatus.PENDING,
                        )
                        .order_by('-created_at', '-id')
                    )
                    for mov in pending_outs:
                        if expected >= Decimal('0.00'):
                            break
                        if apply_changes:
                            available_before = expected + mov.quantity
                            mov.status = StockMovement.MovementStatus.REJECTED
                            mov.status_note = (
                                f"Annulé lors de la réconciliation stock : quantité demandée ({mov.quantity} {mov.product.unit}) "
                                f"supérieure au stock réel vérifié ({available_before} {mov.product.unit})."
                            )
                            mov.save()
                            expected = WarehouseStock.compute_ledger_quantity(wh_id, prod_id)
                        else:
                            self.stdout.write(
                                self.style.WARNING(
                                    f"[DRY-RUN] Rejetterait OUT PENDING #{mov.id} ({mov.quantity} {mov.product.unit}) "
                                    f"pour résorber déficit ({expected})"
                                )
                            )

                if expected < Decimal('0.00') and apply_changes:
                    raise ValueError(
                        f"Solde théorique toujours négatif ({expected}) pour warehouse={wh_id}, product={prod_id}."
                    )

                label = (
                    f"{ws.warehouse.name} | {ws.product.sku}"
                    if ws
                    else f"warehouse={wh_id} | product={prod_id}"
                )
                if current_qty != expected:
                    msg = f"{label}: DB={current_qty} -> Ledger={expected}"
                    if apply_changes:
                        if ws is None:
                            ws = WarehouseStock.objects.create(
                                warehouse_id=wh_id, product_id=prod_id, quantity=expected
                            )
                        else:
                            ws.quantity = expected
                            ws.save(update_fields=['quantity', 'updated_at'])
                        self.stdout.write(self.style.SUCCESS(f"[CORRIGÉ] {msg}"))
                    else:
                        self.stdout.write(self.style.WARNING(f"[ÉCART] {msg}"))
                else:
                    self.stdout.write(f"[OK] {label}: {current_qty}")
