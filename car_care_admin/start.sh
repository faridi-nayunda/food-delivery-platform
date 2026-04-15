#!/bin/sh

echo "Applying staticfiles"
python manage.py collectstatic --settings care_backend.settings.production --noinput

echo "Applying database migrations..."
python manage.py migrate --settings care_backend.settings.production --noinput

echo "Seeding RBAC data..."
python manage.py seed_rbac --settings care_backend.settings.production

echo "Starting Gunicorn server"
gunicorn care_backend.wsgi:application --bind 0.0.0.0:8001 --workers 3