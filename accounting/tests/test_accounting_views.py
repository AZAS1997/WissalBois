import pytest
from django.urls import reverse
from django.test import Client
from django.contrib.auth.models import User, Group
from accounts.models import User as CustomUser
from accounting.models import Account, JournalEntry, JournalLine

@pytest.fixture
def client():
    return Client()

@pytest.fixture
def create_user(db):
    def _make(username, password, groups=None):
        user = CustomUser.objects.create_user(username=username, password=password)
        if groups:
            for grp in groups:
                user.groups.add(grp)
        return user
    return _make

@pytest.fixture
def groups(db):
    # Ensure groups exist (they are created by management command, but we create if missing)
    admin, _ = Group.objects.get_or_create(name='Admin')
    manager, _ = Group.objects.get_or_create(name='Manager')
    operator, _ = Group.objects.get_or_create(name='Operator')
    accountant, _ = Group.objects.get_or_create(name='Accountant')
    return {'admin': admin, 'manager': manager, 'operator': operator, 'accountant': accountant}

def login_client(client, username, password):
    login_success = client.login(username=username, password=password)
    assert login_success

def test_accountant_can_access_accounting_pages(client, create_user, groups, db):
    # Create an accountant user
    user = create_user('acct_user', 'pass123', [groups['accountant']])
    login_client(client, 'acct_user', 'pass123')
    # Access accounts list view
    resp = client.get(reverse('accounting-accounts'))
    assert resp.status_code == 200
    # Access journals list view
    resp = client.get(reverse('accounting-journals'))
    assert resp.status_code == 200

def test_non_accountant_cannot_access_accounting_pages(client, create_user, groups, db):
    # Operator should be denied
    user = create_user('op_user', 'pass123', [groups['operator']])
    login_client(client, 'op_user', 'pass123')
    resp = client.get(reverse('accounting-accounts'))
    assert resp.status_code == 403
    resp = client.get(reverse('accounting-journals'))
    assert resp.status_code == 403
