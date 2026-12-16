from django.contrib.auth.mixins import UserPassesTestMixin


class RoleRequiredMixin(UserPassesTestMixin):
    """Mixin to restrict access to class-based views based on the custom ``User.role`` field.
    Child classes must define ``allowed_roles`` -- a list of role strings (e.g. ``['admin', 'comptable']``).
    The mixin checks both the ``role`` attribute on the user model and group membership, allowing either
    approach to grant access.
    """
    allowed_roles = []

    def test_func(self):
        user = self.request.user
        if not user.is_authenticated:
            return False
        # Direct role attribute check
        if hasattr(user, 'role') and user.role in self.allowed_roles:
            return True
        # Group membership fallback
        if user.groups.filter(name__in=self.allowed_roles).exists():
            return True
        return False
