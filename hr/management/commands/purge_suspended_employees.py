from django.core.management.base import BaseCommand
from django.utils import timezone

from hr.models import Employee


class Command(BaseCommand):
    help = "Supprime automatiquement les collaborateurs mis en arrêt depuis au moins 1 mois (30 jours)."

    def add_arguments(self, parser):
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help="Affiche les profils expirés sans effectuer de suppression.",
        )

    def handle(self, *args, **options):
        now = timezone.now()
        if options['dry_run']:
            expired = list(
                Employee.objects.filter(
                    is_active=False,
                    scheduled_deletion_at__isnull=False,
                    scheduled_deletion_at__lte=now,
                ).values('id', 'matricule', 'first_name', 'last_name', 'deactivated_at', 'scheduled_deletion_at')
            )
            self.stdout.write(f"[DRY-RUN] {len(expired)} collaborateur(s) expiré(s) : {expired}")
            return

        count, matricules = Employee.purge_expired_deactivated(now=now)
        self.stdout.write(
            self.style.SUCCESS(f"Suppression automatique terminée : {count} collaborateur(s) supprimé(s) {matricules}.")
        )
