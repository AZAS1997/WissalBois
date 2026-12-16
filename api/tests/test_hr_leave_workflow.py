from decimal import Decimal
import pytest
from django.core.management import call_command
from rest_framework.test import APIClient

from accounts.models import User
from hr.models import Employee, LeaveRequest


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


@pytest.fixture
def hr_workflow_env(db):
    admin = User.objects.create_superuser(
        username='adm_preserve_test',
        password='admin_secret_password',
        role=User.Roles.ADMIN,
    )
    hr_agent = User.objects.create_user(
        username='hr_agent_test',
        password='pwd',
        department=User.Departments.RH,
        role=User.Roles.RH,
    )
    resp_rh = User.objects.create_user(
        username='resp_rh_test',
        password='pwd',
        department=User.Departments.RH,
        role=User.Roles.RESPONSABLE_RH,
    )
    resp_comm = User.objects.create_user(
        username='resp_comm_test',
        password='pwd',
        department=User.Departments.COMMERCIAL,
        role=User.Roles.COMMERCIAL,
    )
    resp_achat = User.objects.create_user(
        username='resp_achat_test',
        password='pwd',
        department=User.Departments.ACHATS,
        role=User.Roles.ACHAT,
    )
    resp_prod = User.objects.create_user(
        username='resp_prod_test',
        password='pwd',
        department=User.Departments.PRODUCTION,
        role=User.Roles.RESPONSABLE_SERVICE,
    )
    direction = User.objects.create_user(
        username='dir_test',
        password='pwd',
        department=User.Departments.DIRECTION,
        role=User.Roles.DIRECTION,
    )

    emp_comm = Employee.objects.create(
        first_name='Yassine',
        last_name='Berrada',
        role_title='Conseiller Commercial',
        department='Commercial',
        base_salary=Decimal('7000.00'),
    )
    emp_prod = Employee.objects.create(
        first_name='Karim',
        last_name='El Idrissi',
        role_title="Chef d'Équipe Découpe",
        department='Production',
        base_salary=Decimal('6200.00'),
    )
    emp_achat = Employee.objects.create(
        first_name='Salma',
        last_name='Alami',
        role_title='Acheteuse Senior',
        department='Achats',
        base_salary=Decimal('7500.00'),
    )

    return {
        'admin': admin,
        'hr_agent': hr_agent,
        'resp_rh': resp_rh,
        'resp_comm': resp_comm,
        'resp_achat': resp_achat,
        'resp_prod': resp_prod,
        'direction': direction,
        'emp_comm': emp_comm,
        'emp_prod': emp_prod,
        'emp_achat': emp_achat,
    }


@pytest.mark.django_db
def test_two_hr_profiles_leave_validation_privilege_split(hr_workflow_env):
    c_hr = _client(hr_workflow_env['hr_agent'])
    c_resp_rh = _client(hr_workflow_env['resp_rh'])
    c_prod = _client(hr_workflow_env['resp_prod'])
    c_comm = _client(hr_workflow_env['resp_comm'])
    c_dir = _client(hr_workflow_env['direction'])
    c_admin = _client(hr_workflow_env['admin'])

    # 1. Admin peut créer les deux profils RH distincts (HR vs Responsable RH)
    r_create_hr = c_admin.post(
        '/api/users/',
        {
            'username': 'new_hr_agent',
            'password': 'pwd',
            'department': 'rh',
            'role': 'rh',
        },
        format='json',
    )
    assert r_create_hr.status_code == 201
    assert r_create_hr.data['role'] == 'rh'

    r_create_resp_rh = c_admin.post(
        '/api/users/',
        {
            'username': 'new_resp_rh',
            'password': 'pwd',
            'department': 'rh',
            'role': 'responsable_rh',
        },
        format='json',
    )
    assert r_create_resp_rh.status_code == 201
    assert r_create_resp_rh.data['role'] == 'responsable_rh'
    assert r_create_resp_rh.data['department'] == 'rh'

    # 2. Le Responsable Production demande un congé pour un employé Production -> OK (toujours en_attente)
    req_resp = c_prod.post(
        '/api/leaves/',
        {
            'employee': hr_workflow_env['emp_prod'].id,
            'leave_type': 'conge_paye',
            'start_date': '2026-12-01',
            'end_date': '2026-12-05',
            'days_count': 5,
            'reason': 'Repos annuel',
            'status': 'approuve',  # Tentative de contournement doit être ignorée
        },
        format='json',
    )
    assert req_resp.status_code == 201
    leave_id = req_resp.data['id']
    assert req_resp.data['status'] == LeaveRequest.Status.PENDING
    assert req_resp.data['requested_by'] == hr_workflow_env['resp_prod'].id

    # 3. Le Responsable Production ne peut PAS valider ni refuser sa propre demande (403)
    assert c_prod.post(
        f'/api/leaves/{leave_id}/decide/',
        {'status': LeaveRequest.Status.APPROVED},
        format='json',
    ).status_code == 403

    # 4. Le profil HR standard ('rh') ne peut PAS valider ni refuser une demande de congé (403)
    assert c_hr.post(
        f'/api/leaves/{leave_id}/decide/',
        {'status': LeaveRequest.Status.APPROVED},
        format='json',
    ).status_code == 403
    assert c_hr.patch(
        f'/api/leaves/{leave_id}/',
        {'status': LeaveRequest.Status.APPROVED},
        format='json',
    ).status_code == 403

    # 5. Un autre Responsable de Service (Commercial) et Direction ne peuvent PAS valider (403)
    assert c_comm.post(
        f'/api/leaves/{leave_id}/decide/',
        {'status': LeaveRequest.Status.APPROVED},
        format='json',
    ).status_code == 403
    assert c_dir.post(
        f'/api/leaves/{leave_id}/decide/',
        {'status': LeaveRequest.Status.APPROVED},
        format='json',
    ).status_code == 403

    # 6. Seul le Responsable RH valide ou refuse la demande (200)
    val_resp = c_resp_rh.post(
        f'/api/leaves/{leave_id}/decide/',
        {'status': LeaveRequest.Status.APPROVED, 'decision_note': 'Planning validé'},
        format='json',
    )
    assert val_resp.status_code == 200
    assert val_resp.data['leave']['status'] == LeaveRequest.Status.APPROVED
    assert val_resp.data['leave']['validated_by'] == hr_workflow_env['resp_rh'].id
    assert val_resp.data['leave']['decision_note'] == 'Planning validé'


@pytest.mark.django_db
def test_service_manager_scoping_employees_and_leaves(hr_workflow_env):
    c_comm = _client(hr_workflow_env['resp_comm'])
    c_achat = _client(hr_workflow_env['resp_achat'])
    c_hr = _client(hr_workflow_env['hr_agent'])
    c_resp_rh = _client(hr_workflow_env['resp_rh'])

    # Responsable Commercial ne voit que les employés Commercial
    emp_list_comm = c_comm.get('/api/employees/').json()
    assert [e['id'] for e in emp_list_comm] == [hr_workflow_env['emp_comm'].id]

    # Responsable Achats ne voit que les employés Achats
    emp_list_achat = c_achat.get('/api/employees/').json()
    assert [e['id'] for e in emp_list_achat] == [hr_workflow_env['emp_achat'].id]

    # HR et Responsable RH voient tous les employés (3)
    assert len(c_hr.get('/api/employees/').json()) == 3
    assert len(c_resp_rh.get('/api/employees/').json()) == 3

    # Responsable Commercial ne peut PAS soumettre de congé pour un employé Production ou Achats (403)
    cross_service = c_comm.post(
        '/api/leaves/',
        {
            'employee': hr_workflow_env['emp_prod'].id,
            'leave_type': 'conge_paye',
            'start_date': '2026-12-10',
            'end_date': '2026-12-12',
            'days_count': 3,
        },
        format='json',
    )
    assert cross_service.status_code == 403

    # Responsable Commercial peut soumettre pour son équipe Commercial, puis Responsable RH peut refuser
    ok_comm = c_comm.post(
        '/api/leaves/',
        {
            'employee': hr_workflow_env['emp_comm'].id,
            'leave_type': 'maladie',
            'start_date': '2026-12-10',
            'end_date': '2026-12-11',
            'days_count': 2,
            'reason': 'Arrêt maladie',
        },
        format='json',
    )
    assert ok_comm.status_code == 201
    comm_leave_id = ok_comm.data['id']

    # Responsable Achats ne voit pas la demande du service Commercial
    assert c_achat.get('/api/leaves/').json() == []

    # Responsable RH peut refuser la demande
    rej_resp = c_resp_rh.post(
        f'/api/leaves/{comm_leave_id}/decide/',
        {'status': LeaveRequest.Status.REJECTED, 'decision_note': 'Justificatif manquant'},
        format='json',
    )
    assert rej_resp.status_code == 200
    assert rej_resp.data['leave']['status'] == LeaveRequest.Status.REJECTED


@pytest.mark.django_db
def test_seed_100_employees_across_all_services_preserves_admin(db):
    admin = User.objects.create_superuser(
        username='admin',
        password='untouched_admin_password',
        first_name='Super',
        last_name='Admin',
        role=User.Roles.ADMIN,
    )
    pwd_hash_before = admin.password

    call_command('seed_company_staff')

    # Exactement 100 personnes réparties sur tous les services
    assert Employee.objects.count() == 100
    depts = set(Employee.objects.values_list('department', flat=True))
    assert {'Production', 'Logistique', 'Commercial', 'Achats', 'Comptabilité', 'Ressources Humaines', 'Direction'}.issubset(depts)

    # Admin strictement inchangé
    admin.refresh_from_db()
    assert admin.password == pwd_hash_before
    assert admin.role == User.Roles.ADMIN
    assert admin.is_superuser is True
    assert admin.check_password('untouched_admin_password')

    # Idempotence : relancer la commande ne crée pas de doublons au-delà de 100
    call_command('seed_company_staff')
    assert Employee.objects.count() == 100


@pytest.mark.django_db
def test_employee_modification_suspension_and_auto_delete_after_one_month(hr_workflow_env):
    from datetime import timedelta
    from django.utils import timezone
    from hr.tasks import purge_expired_employees

    c_hr = _client(hr_workflow_env['hr_agent'])
    c_resp_rh = _client(hr_workflow_env['resp_rh'])
    c_prod = _client(hr_workflow_env['resp_prod'])
    emp = hr_workflow_env['emp_prod']

    # Un responsable de service ne peut pas modifier un collaborateur (403)
    assert c_prod.patch(
        f'/api/employees/{emp.id}/',
        {'role_title': 'Hack'},
        format='json',
    ).status_code == 403

    # HR et Responsable RH peuvent modifier un collaborateur
    upd = c_hr.patch(
        f'/api/employees/{emp.id}/',
        {
            'role_title': 'Chef Atelier Senior',
            'department': 'Production',
            'base_salary': '7500.00',
        },
        format='json',
    )
    assert upd.status_code == 200
    assert upd.data['role_title'] == 'Chef Atelier Senior'
    assert upd.data['base_salary'] == '7500.00'

    # Mise en arrêt du profil -> programme la suppression automatique à +30 jours (1 mois)
    susp = c_resp_rh.post(f'/api/employees/{emp.id}/suspend/', format='json')
    assert susp.status_code == 200
    emp.refresh_from_db()
    assert emp.is_active is False
    assert emp.deactivated_at is not None
    assert emp.scheduled_deletion_at is not None
    delta_days = (emp.scheduled_deletion_at - emp.deactivated_at).days
    assert delta_days == 30
    assert susp.data['employee']['days_until_deletion'] == 30

    # Réactivation annule la suppression programmée
    react = c_hr.post(f'/api/employees/{emp.id}/reactivate/', format='json')
    assert react.status_code == 200
    emp.refresh_from_db()
    assert emp.is_active is True
    assert emp.deactivated_at is None
    assert emp.scheduled_deletion_at is None

    # Remettre en arrêt à -20 jours (< 1 mois) -> NE doit PAS être supprimé
    c_resp_rh.post(f'/api/employees/{emp.id}/suspend/', format='json')
    emp.refresh_from_db()
    Employee.objects.filter(pk=emp.id).update(
        deactivated_at=timezone.now() - timedelta(days=20),
        scheduled_deletion_at=timezone.now() + timedelta(days=10),
    )
    assert Employee.purge_expired_deactivated()[0] == 0
    assert Employee.objects.filter(pk=emp.id).exists()

    # Profil mis en arrêt depuis 31 jours (> 1 mois) -> supprimé automatiquement via GET /api/employees/ et Celery
    emp_comm = hr_workflow_env['emp_comm']
    c_resp_rh.post(f'/api/employees/{emp_comm.id}/suspend/', format='json')
    Employee.objects.filter(pk=emp_comm.id).update(
        deactivated_at=timezone.now() - timedelta(days=31),
        scheduled_deletion_at=timezone.now() - timedelta(days=1),
    )
    # Vérifier la suppression automatique déclenchée à la consultation de la page collaborateurs
    list_resp = c_hr.get('/api/employees/')
    assert list_resp.status_code == 200
    returned_ids = {item['id'] for item in list_resp.json()}
    assert emp_comm.id not in returned_ids
    assert emp.id in returned_ids
    assert not Employee.objects.filter(pk=emp_comm.id).exists()

    # Vérifier la tâche Celery purge_expired_employees sur un autre profil expiré
    emp_achat = hr_workflow_env['emp_achat']
    c_resp_rh.post(f'/api/employees/{emp_achat.id}/suspend/', format='json')
    Employee.objects.filter(pk=emp_achat.id).update(
        deactivated_at=timezone.now() - timedelta(days=35),
        scheduled_deletion_at=timezone.now() - timedelta(days=5),
    )
    res_msg = purge_expired_employees()
    assert 'Purged 1' in res_msg
    assert not Employee.objects.filter(pk=emp_achat.id).exists()

