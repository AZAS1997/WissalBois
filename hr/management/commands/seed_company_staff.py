from datetime import date, timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import User
from hr.models import Employee, LeaveRequest


SERVICE_STAFF_QUOTAS = [
    (
        'Production',
        32,
        Decimal('5200.00'),
        [
            "Chef d'Atelier Découpe",
            "Opérateur Scie à Panneaux",
            "Technicien Plaquage de Chants",
            "Menuisier Ébéniste",
            "Contrôleur Qualité Bois",
            "Agent Maintenance Industrielle",
            "Cariste Atelier Production",
            "Conducteur de Ligne CNC",
        ],
    ),
    (
        'Logistique',
        22,
        Decimal('5500.00'),
        [
            "Magasinier Principal",
            "Chef de Quai Expéditions",
            "Préparateur de Commandes",
            "Cariste Dépôt",
            "Agent de Réception Stock",
            "Chauffeur Poids Lourd",
        ],
    ),
    (
        'Commercial',
        18,
        Decimal('7200.00'),
        [
            "Responsable Commercial",
            "Technico-Commercial Bois",
            "Chargé d'Affaires B2B",
            "Assistant(e) Commercial(e)",
            "Conseiller Clientèle Chantier",
        ],
    ),
    (
        'Achats',
        10,
        Decimal('7500.00'),
        [
            "Responsable Achats",
            "Acheteur Bois & Panneaux",
            "Approvisionneur Import",
            "Assistant Achats & Conformité",
        ],
    ),
    (
        'Comptabilité',
        8,
        Decimal('7000.00'),
        [
            "Chef Comptable",
            "Comptable Fournisseurs",
            "Comptable Clients",
            "Assistant Fiscalité TVA",
        ],
    ),
    (
        'Ressources Humaines',
        6,
        Decimal('6800.00'),
        [
            "Responsable RH",
            "Chargé(e) RH & Paie",
            "Chargé de Pointage",
            "Assistant(e) Social(e)",
        ],
    ),
    (
        'Direction',
        4,
        Decimal('14000.00'),
        [
            "Directeur d'Exploitation",
            "Contrôleur de Gestion",
            "Assistant(e) de Direction",
            "Responsable Qualité & Méthodes",
        ],
    ),
]

FIRST_NAMES = [
    "Mohammed", "Fatima", "Youssef", "Khadija", "Rachid", "Siham", "Karim", "Nadia",
    "Hassan", "Salma", "Omar", "Amina", "Tariq", "Imane", "Adil", "Zineb",
    "Hamza", "Meriem", "Said", "Latifa", "Abdellah", "Houda", "Nabil", "Soukaina",
    "Mourad", "Asmae", "Khalid", "Samira", "Mehdi", "Loubna", "Anas", "Hanane",
    "Reda", "Wafa", "Bilal", "Chaimae", "Ayoub", "Ghizlane", "Ismail", "Nawal",
]

LAST_NAMES = [
    "El Idrissi", "Berrada", "Tazi", "El Amrani", "Mansouri", "Kettani", "Benjelloun",
    "Alami", "Benmoussa", "Chraibi", "Bennani", "Lahlou", "Fassi", "Zemmouri",
    "El Ouardi", "Benchekroun", "Alaoui", "Tounsi", "Belkadi", "Haddad",
    "Rais", "Naciri", "Benali", "Skalli", "Tahiri",
]


class Command(BaseCommand):
    help = (
        "Peuple jusqu'à 100 collaborateurs répartis sur tous les services de la société "
        "et prépare les profils RH / Responsable de Service sans jamais toucher aux comptes Admin."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            '--target',
            type=int,
            default=100,
            help="Nombre total cible de collaborateurs actifs dans la société (défaut: 100).",
        )

    def handle(self, *args, **options):
        target_total = options['target']

        # Garde-fou strict : capturer l'état des comptes Admin avant exécution pour garantir 0 modification
        admin_snapshot = list(
            User.objects.filter(is_superuser=True)
            .values('id', 'username', 'role', 'password', 'is_active')
            .order_by('id')
        )

        with transaction.atomic():
            # 1. Créer uniquement les comptes de démonstration manquants (ne jamais modifier Admin ni existants)
            demo_accounts = [
                {
                    'username': 'responsable_rh',
                    'first_name': 'Nadia',
                    'last_name': 'Benmoussa',
                    'email': 'responsable.rh@wissalbois.ma',
                    'department': User.Departments.RH,
                    'role': User.Roles.RESPONSABLE_RH,
                    'pwd': 'rh123456',
                },
                {
                    'username': 'responsable_production',
                    'first_name': 'Rachid',
                    'last_name': 'El Idrissi',
                    'email': 'production@wissalbois.ma',
                    'department': User.Departments.PRODUCTION,
                    'role': User.Roles.RESPONSABLE_SERVICE,
                    'pwd': 'prod123456',
                },
            ]
            for acc in demo_accounts:
                existing = User.objects.filter(username=acc['username']).first()
                if existing is None:
                    u = User.objects.create_user(
                        username=acc['username'],
                        password=acc['pwd'],
                        first_name=acc['first_name'],
                        last_name=acc['last_name'],
                        email=acc['email'],
                        department=acc['department'],
                        role=acc['role'],
                    )
                    self.stdout.write(self.style.SUCCESS(f"[CRÉÉ PROFIL] @{u.username} ({u.department} / {u.role})"))
                else:
                    self.stdout.write(f"[CONSERVÉ] @{existing.username} ({existing.department} / {existing.role})")

            # 2. Compléter les collaborateurs jusqu'à `target_total` (100) sur tous les services
            existing_total = Employee.objects.count()
            created_count = 0
            idx = existing_total

            if existing_total < target_total:
                to_create_by_dept = []
                for dept_name, quota, base_sal, titles in SERVICE_STAFF_QUOTAS:
                    current_in_dept = Employee.objects.filter(department__iexact=dept_name).count()
                    needed = max(0, quota - current_in_dept)
                    for i in range(needed):
                        to_create_by_dept.append((dept_name, base_sal, titles, i))

                # Ajuster si besoin pour atteindre exactement target_total
                remaining = target_total - existing_total
                if len(to_create_by_dept) < remaining:
                    extra = remaining - len(to_create_by_dept)
                    prod_quota = SERVICE_STAFF_QUOTAS[0]
                    for j in range(extra):
                        to_create_by_dept.append((prod_quota[0], prod_quota[2], prod_quota[3], 100 + j))

                to_create_by_dept = to_create_by_dept[:remaining]

                for offset, (dept_name, base_sal, titles, slot_i) in enumerate(to_create_by_dept):
                    seq = idx + offset + 1
                    fn = FIRST_NAMES[(seq * 3 + slot_i) % len(FIRST_NAMES)]
                    ln = LAST_NAMES[(seq * 5 + offset) % len(LAST_NAMES)]
                    title = titles[slot_i % len(titles)]
                    salary = base_sal + Decimal(str((slot_i % 5) * 350))
                    hire = date(2022, 1, 15) + timedelta(days=(seq * 19) % 1400)
                    email_slug = f"{fn.lower().replace(' ', '')}.{ln.lower().replace(' ', '')}.{seq}@wissalbois.ma"
                    phone = f"+212 6 {(10 + seq % 89):02d} {(20 + (seq * 3) % 79):02d} {(30 + (seq * 7) % 69):02d} {(40 + (seq * 11) % 59):02d}"

                    Employee.objects.create(
                        first_name=fn,
                        last_name=ln,
                        role_title=title,
                        department=dept_name,
                        email=email_slug,
                        phone=phone,
                        base_salary=salary,
                        hire_date=hire,
                        is_active=True,
                    )
                    created_count += 1

            # 3. Créer quelques demandes de congés de démonstration si peu présentes
            if LeaveRequest.objects.count() < 5:
                resp_rh = User.objects.filter(role=User.Roles.RESPONSABLE_RH).first()
                req_users = {
                    'Production': User.objects.filter(role=User.Roles.RESPONSABLE_SERVICE).first(),
                    'Logistique': User.objects.filter(role=User.Roles.MAGASINIER).first(),
                    'Commercial': User.objects.filter(role=User.Roles.COMMERCIAL).first(),
                    'Achats': User.objects.filter(role=User.Roles.ACHAT).first(),
                    'Comptabilité': User.objects.filter(role__in=[User.Roles.COMPTA, User.Roles.COMPTABLE]).first(),
                }
                samples = [
                    ('Production', LeaveRequest.LeaveType.PAID, 5, "Congé annuel planifié équipe découpe", LeaveRequest.Status.PENDING),
                    ('Achats', LeaveRequest.LeaveType.SPECIAL, 2, "Démarches administratives familiales", LeaveRequest.Status.PENDING),
                    ('Commercial', LeaveRequest.LeaveType.PAID, 4, "Repos trimestriel après clôture objectif", LeaveRequest.Status.APPROVED),
                    ('Comptabilité', LeaveRequest.LeaveType.SICK, 3, "Certificat médical transmis par chef de service", LeaveRequest.Status.PENDING),
                ]
                for dept, ltype, days, reason, st in samples:
                    emp = Employee.objects.filter(department__iexact=dept).order_by('id').first()
                    if emp and not LeaveRequest.objects.filter(employee=emp, reason=reason).exists():
                        LeaveRequest.objects.create(
                            employee=emp,
                            leave_type=ltype,
                            start_date=date(2026, 12, 1),
                            end_date=date(2026, 12, days),
                            days_count=days,
                            reason=reason,
                            status=st,
                            requested_by=req_users.get(dept),
                            validated_by=resp_rh if st == LeaveRequest.Status.APPROVED else None,
                            decision_note="Validé lors du planning congés" if st == LeaveRequest.Status.APPROVED else '',
                        )

        # Vérification stricte que les comptes Admin n'ont subi AUCUNE altération
        admin_after = list(
            User.objects.filter(is_superuser=True)
            .values('id', 'username', 'role', 'password', 'is_active')
            .order_by('id')
        )
        assert admin_snapshot == admin_after, "Les comptes Admin ont été modifiés !"

        total_now = Employee.objects.count()
        self.stdout.write(
            self.style.SUCCESS(
                f"Terminé : {created_count} collaborateurs créés (total société = {total_now}). Comptes Admin intacts ({len(admin_after)})."
            )
        )
