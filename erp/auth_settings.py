# Allauth and JWT settings
SITE_ID = 1

# Authentication backends – Allauth first, then default ModelBackend
AUTHENTICATION_BACKENDS = [
    'django.contrib.auth.backends.ModelBackend',
    'allauth.account.auth_backends.AuthenticationBackend',
]

# Allauth configuration (basic – can be extended later)
ACCOUNT_AUTHENTICATION_METHOD = 'username_email'
ACCOUNT_EMAIL_REQUIRED = True
ACCOUNT_EMAIL_VERIFICATION = 'optional'
ACCOUNT_USERNAME_REQUIRED = True

# REST framework JWT settings (already added earlier) – keep for reference
# REST_FRAMEWORK and SIMPLE_JWT are defined earlier in settings.py
