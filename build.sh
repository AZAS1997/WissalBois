#!/bin/bash
set -o errexit

echo "Installing dependencies..."
pip install -r requirements.txt

echo "Installing frontend dependencies..."
cd frontend
npm install
npm run build
cd ..

echo "Collecting static files..."
python manage.py collectstatic --no-input

echo "Running migrations..."
python manage.py migrate

echo "Creating superuser if not exists..."
python manage.py shell << END
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
	User.objects.create_superuser('admin', 'admin@example.com', 'admin1234')
	print("Superuser created successfully")
else:
	print("Superuser already exists")
END

echo "Build completed successfully!"
