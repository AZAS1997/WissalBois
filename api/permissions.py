from rest_framework.permissions import DjangoModelPermissions


class ObjPermsOrReadOnly(DjangoModelPermissions):
    """Enforce model-level permissions for all HTTP methods, including read.

    DjangoModelPermissions by default does not map GET to any permission.
    We override perms_map to require ``view_<model>`` for read operations,
    so that only users with the correct group permissions can access the API.
    """

    perms_map = {
        'GET': ['%(app_label)s.view_%(model_name)s'],
        'OPTIONS': [],
        'HEAD': [],
        'POST': ['%(app_label)s.add_%(model_name)s'],
        'PUT': ['%(app_label)s.change_%(model_name)s'],
        'PATCH': ['%(app_label)s.change_%(model_name)s'],
        'DELETE': ['%(app_label)s.delete_%(model_name)s'],
    }
