from celery import shared_task
from hr.models import Employee


@shared_task
def purge_expired_employees():
    """Supprime automatiquement les collaborateurs mis en arrêt depuis plus d'un mois (30 jours)."""
    count, matricules = Employee.purge_expired_deactivated()
    return f"Purged {count} expired employee(s): {matricules}"
