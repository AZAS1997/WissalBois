from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin


class RoleRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    allowed_roles = None

    def test_func(self):
        if self.allowed_roles is None:
            return True
        return self.request.user.is_authenticated and self.request.user.role in self.allowed_roles
