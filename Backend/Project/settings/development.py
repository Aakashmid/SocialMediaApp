from .base import *
import dj_database_url
from supabase import create_client
from Project.supabase_config import get_public_bucket_url , validate_supabase_config

DEBUG = True
SECRET_KEY = 'django-insecure-52sh(q&%=7i)x!**qbx(gu-7)x6pz6egt93@t!#em6s$&=p6wz'

ALLOWED_HOSTS = ["*"]


DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}


CORS_ALLOW_ALL_ORIGINS = True



# # # Media settings
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

