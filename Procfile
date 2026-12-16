release: bash build.sh
web: gunicorn erp.wsgi
# Optionnel - Décommenter si Redis disponible
# worker: celery -A erp worker -l info
# beat: celery -A erp beat -l info
