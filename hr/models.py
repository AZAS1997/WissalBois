from datetime import timedelta
from django.conf import settings
from django.db import models, transaction
from django.utils import timezone


class Employee(models.Model):
	matricule = models.CharField(max_length=30, unique=True, null=True, blank=True)
	first_name = models.CharField(max_length=100)
	last_name = models.CharField(max_length=100)
	role_title = models.CharField(max_length=150)
	department = models.CharField(max_length=100, default='Production')
	email = models.EmailField(blank=True)
	phone = models.CharField(max_length=50, blank=True)
	base_salary = models.DecimalField(max_digits=12, decimal_places=2, default=5000.00)
	hire_date = models.DateField(default=timezone.localdate)
	is_active = models.BooleanField(default=True)
	deactivated_at = models.DateTimeField(null=True, blank=True)
	scheduled_deletion_at = models.DateTimeField(null=True, blank=True, db_index=True)

	AUTO_DELETE_AFTER_DAYS = 30

	def save(self, *args, **kwargs):
		if not self.matricule:
			next_num = Employee.objects.count() + 1
			candidate = f'EMP-{next_num:04d}'
			while Employee.objects.filter(matricule=candidate).exists():
				next_num += 1
				candidate = f'EMP-{next_num:04d}'
			self.matricule = candidate

		if self.is_active:
			self.deactivated_at = None
			self.scheduled_deletion_at = None
		else:
			now = timezone.now()
			if not self.deactivated_at:
				self.deactivated_at = now
			if not self.scheduled_deletion_at:
				self.scheduled_deletion_at = self.deactivated_at + timedelta(days=self.AUTO_DELETE_AFTER_DAYS)

		super().save(*args, **kwargs)

	@classmethod
	def purge_expired_deactivated(cls, now=None):
		"""Supprime automatiquement les profils mis en arrêt depuis plus d'un mois (30 jours)."""
		ref_now = now or timezone.now()
		with transaction.atomic():
			expired_qs = cls.objects.filter(
				is_active=False,
				scheduled_deletion_at__isnull=False,
				scheduled_deletion_at__lte=ref_now,
			)
			matricules = list(expired_qs.values_list('matricule', flat=True))
			if not matricules:
				return 0, []
			expired_qs.delete()
			return len(matricules), matricules

	def __str__(self):
		return f"{self.first_name} {self.last_name} ({self.matricule})"


class LeaveRequest(models.Model):
	class LeaveType(models.TextChoices):
		PAID = 'conge_paye', 'Congé Payé'
		SICK = 'maladie', 'Congé Maladie'
		UNPAID = 'sans_solde', 'Sans Solde'
		SPECIAL = 'exceptionnel', 'Congé Exceptionnel'

	class Status(models.TextChoices):
		PENDING = 'en_attente', 'En attente'
		APPROVED = 'approuve', 'Accordé'
		REJECTED = 'refuse', 'Refusé'

	employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='leaves')
	leave_type = models.CharField(max_length=30, choices=LeaveType.choices, default=LeaveType.PAID)
	start_date = models.DateField()
	end_date = models.DateField()
	days_count = models.IntegerField(default=1)
	reason = models.TextField(blank=True)
	status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
	requested_by = models.ForeignKey(
		settings.AUTH_USER_MODEL,
		on_delete=models.SET_NULL,
		null=True,
		blank=True,
		related_name='submitted_leave_requests',
	)
	validated_by = models.ForeignKey(
		settings.AUTH_USER_MODEL,
		on_delete=models.SET_NULL,
		null=True,
		blank=True,
		related_name='validated_leave_requests',
	)
	validated_at = models.DateTimeField(null=True, blank=True)
	decision_note = models.TextField(blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	def __str__(self):
		return f"{self.employee} · {self.get_leave_type_display()} ({self.days_count} j)"


class Attendance(models.Model):
	class Status(models.TextChoices):
		PRESENT = 'present', 'Présent'
		LATE = 'retard', 'En retard'
		ABSENT = 'absent', 'Absent non justifié'
		SICK = 'maladie', 'Maladie / Justifié'
		MISSION = 'mission', 'En mission'

	employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='attendances')
	date = models.DateField(default=timezone.localdate)
	check_in = models.TimeField(null=True, blank=True)
	check_out = models.TimeField(null=True, blank=True)
	status = models.CharField(max_length=20, choices=Status.choices, default=Status.PRESENT)
	notes = models.CharField(max_length=255, blank=True)

	class Meta:
		unique_together = ('employee', 'date')

	def __str__(self):
		return f"{self.date} · {self.employee} : {self.status}"


class Payroll(models.Model):
	class Status(models.TextChoices):
		DRAFT = 'brouillon', 'Brouillon'
		VALIDATED = 'valide', 'Validé'
		PAID = 'paye', 'Payé'

	employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='payrolls')
	period = models.CharField(max_length=30)  # ex. 'Novembre 2026'
	base_salary = models.DecimalField(max_digits=12, decimal_places=2)
	bonus = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	deductions = models.DecimalField(max_digits=12, decimal_places=2, default=0)
	net_salary = models.DecimalField(max_digits=12, decimal_places=2)
	payment_date = models.DateField(null=True, blank=True)
	status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)

	def save(self, *args, **kwargs):
		self.net_salary = self.base_salary + self.bonus - self.deductions
		super().save(*args, **kwargs)

	def __str__(self):
		return f"Paie {self.period} · {self.employee} ({self.net_salary} MAD)"


class Claim(models.Model):
	class Priority(models.TextChoices):
		LOW = 'basse', 'Basse'
		MEDIUM = 'moyenne', 'Moyenne'
		HIGH = 'haute', 'Haute'
		URGENT = 'urgente', 'Urgente'

	class Status(models.TextChoices):
		NEW = 'nouveau', 'Nouveau'
		IN_PROGRESS = 'en_cours', 'En cours d’analyse'
		RESOLVED = 'resolu', 'Résolu'
		REJECTED = 'rejete', 'Rejeté'

	employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='claims')
	subject = models.CharField(max_length=200)
	description = models.TextField()
	priority = models.CharField(max_length=20, choices=Priority.choices, default=Priority.MEDIUM)
	status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
	admin_response = models.TextField(blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	def __str__(self):
		return f"[{self.priority.upper()}] {self.subject} · {self.employee}"
