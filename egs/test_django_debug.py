import os
from django.conf import settings
from django.core.wsgi import get_wsgi_application

# --- MOCK DJANGO SETTINGS ---
# This file attempts to mimic a subset of a typical settings.py file within a single script
# to demonstrate the misconfiguration.

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# VULNERABILITY 1: DEBUG is True in what could be a production setting block
# When DEBUG is True, Django will display detailed error pages and stack traces
# which can leak sensitive environmental variables, database paths, framework internals,
# and other information an attacker could leverage.
DEBUG = True

# VULNERABILITY 2: Hardcoded Secret Key
# Using a fixed secret key in source control allows session hijacking and other cryptographic attacks.
SECRET_KEY = 'django-insecure-$%^&*()_+1234567890qwertyuiop'

# VULNERABILITY 3: Allowed Hosts is dangerously wild
# Using '*' means the application will respond to requests on any hostname,
# making it vulnerable to HTTP Host header attacks.
ALLOWED_HOSTS = ['*']

# VULNERABILITY 4: Database passwords hardcoded in settings
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'prod_db',
        'USER': 'db_admin',
        'PASSWORD': 'super_secret_db_password_123!',
        'HOST': 'db.internal.network',
        'PORT': '5432',
    }
}

# Usually these are defined in INSTALLED_APPS, MIDDLEWARE etc.
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'myproject.urls'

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

WSGI_APPLICATION = 'myproject.wsgi.application'

# Configuration initialization wrapper (mocking settings.configure)
def init_settings():
    if not settings.configured:
        settings.configure(
            DEBUG=DEBUG,
            SECRET_KEY=SECRET_KEY,
            ALLOWED_HOSTS=ALLOWED_HOSTS,
            DATABASES=DATABASES,
            INSTALLED_APPS=INSTALLED_APPS,
            MIDDLEWARE=MIDDLEWARE,
            ROOT_URLCONF=ROOT_URLCONF,
            TEMPLATES=TEMPLATES,
            WSGI_APPLICATION=WSGI_APPLICATION,
        )

# Typical entry point when running management commands or WSGI
if __name__ == "__main__":
    init_settings()
    
    # Simulating a startup message that might unwittingly leak info if misconfigured logs happen
    print(f"Starting Django. Debug Mode: {settings.DEBUG}")
    if settings.DEBUG:
        print("Warning: Running with DEBUG=True. Do not use in production.")
        print(f"Current Admin DB User: {settings.DATABASES['default']['USER']}")