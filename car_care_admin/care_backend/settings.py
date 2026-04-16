"""
Django settings for care_backend project.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent

# Load .env file for local development
# In production, Kubernetes secrets are injected as environment variables
# load_dotenv() will not override existing environment variables
load_dotenv(BASE_DIR / ".env")

# -------------------------------------------------------------------
# Environment handling
# -------------------------------------------------------------------
HOST = os.environ.get('DJANGO_HOST', 'development').lower()

if HOST == "production":
    DEBUG = False
else:
    DEBUG = True

# -------------------------------------------------------------------
# Security
# -------------------------------------------------------------------
SECRET_KEY = os.environ.get('SECRET_KEY', 'django-insecure-car-care-admin-dev-key-change-in-prod')
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "*"]

# -------------------------------------------------------------------
# Application definition
# -------------------------------------------------------------------
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    'strawberry_django',
    'oauth2_provider',
    'corsheaders',
    'rest_framework',

    'care_account',
    'care_uaa',
    'care_vehicles',
    'care_garages',
    'care_bookings',
    'care_jobs',
    'care_mechanics',
    'care_service_requests',
    'care_yards',
    'care_services',
    'care_maintenance',
    'care_fuel_logs',
    'care_emergency',
    'care_notifications',
    'care_reviews',
    'care_verification',
    'care_parking',
    'care_spare_parts',
    'care_fuel_stations',
    'care_subscriptions',
    'care_fleet',
    'care_analytics',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'care_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'care_backend.wsgi.application'

# -------------------------------------------------------------------
# Database
# -------------------------------------------------------------------
if HOST == 'production':
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.environ.get('DATABASE_NAME', 'car_care_admin_db'),
            'USER': os.environ.get('DATABASE_USER', 'postgres'),
            'PASSWORD': os.environ.get('DATABASE_PASSWORD', ''),
            'HOST': os.environ.get('DATABASE_HOST', 'localhost'),
            'PORT': os.environ.get('DATABASE_PORT', '5432'),
        }
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR.parent / 'db.sqlite3',
        }
    }

# -------------------------------------------------------------------
# Password validation
# -------------------------------------------------------------------
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# -------------------------------------------------------------------
# Internationalization
# -------------------------------------------------------------------
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# -------------------------------------------------------------------
# Media files
# -------------------------------------------------------------------
MEDIA_URL = "/media/"
MEDIA_ROOT = "/app/media"

# -------------------------------------------------------------------
# Static files
# -------------------------------------------------------------------
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / 'static'

# -------------------------------------------------------------------
# Default primary key field type
# -------------------------------------------------------------------
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# -------------------------------------------------------------------
# Upload limits
# -------------------------------------------------------------------
DATA_UPLOAD_MAX_MEMORY_SIZE = 15728640  # 15 MB
FILE_UPLOAD_MAX_MEMORY_SIZE = 15728640  # 15 MB

# -------------------------------------------------------------------
# CORS & CSRF
# -------------------------------------------------------------------
CORS_ALLOW_ALL_ORIGINS = True

CORS_ORIGIN_WHITELIST = [
    "http://localhost:5173",
    "http://localhost:4200",
    "http://localhost:3000",
]

CSRF_COOKIE_AGE = 3600
CSRF_COOKIE_SECURE = not DEBUG

if DEBUG:
    CSRF_TRUSTED_ORIGINS = [
        "http://localhost:5173",
        "http://localhost:4200",
        "http://localhost:8000",
        "http://localhost:8001",
        "http://127.0.0.1:8000",
        "http://127.0.0.1:8001",
    ]
else:
    CSRF_TRUSTED_ORIGINS = [
        os.environ.get('CSRF_TRUSTED_ORIGIN', 'http://172.17.17.82:31056'),
    ]

CORS_ALLOW_METHODS = ["GET", "OPTIONS", "PATCH", "POST", "PUT", "DELETE"]

CORS_ALLOW_HEADERS = (
    "accept",
    "authorization",
    "content-type",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
    "platform",
)

# -------------------------------------------------------------------
# OAuth2 Config (django-oauth-toolkit)
# -------------------------------------------------------------------
OAUTH2_PROVIDER = {
    'ACCESS_TOKEN_EXPIRE_SECONDS': 3600,        # 1 hour
    'REFRESH_TOKEN_EXPIRE_SECONDS': 604800,     # 1 week
    'ROTATE_REFRESH_TOKEN': True,
}

AUTHENTICATION_BACKENDS = [
    'care_account.backends.EmailBackend',
    'django.contrib.auth.backends.ModelBackend',
]

# -------------------------------------------------------------------
# REST Framework
# -------------------------------------------------------------------
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'oauth2_provider.contrib.rest_framework.OAuth2Authentication',
    ),
}

# -------------------------------------------------------------------
# Defaults
# -------------------------------------------------------------------
DEFAULT_SUPER_PASS = os.environ.get('DEFAULT_SUPER_PASS', 'care_admin')
