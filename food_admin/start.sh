#!/bin/sh

echo "Applying staticfiles"
python manage.py collectstatic --settings food_backend.settings --noinput

echo "Applying database migrations..."
python manage.py migrate --settings food_backend.settings --noinput

echo "Starting Gunicorn server"
gunicorn food_backend.wsgi:application --bind 0.0.0.0:8001 --timeout 120 --workers 2
