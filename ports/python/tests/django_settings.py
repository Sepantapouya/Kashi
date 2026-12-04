SECRET_KEY = "kashi-tests"
INSTALLED_APPS = ["django.contrib.contenttypes", "kashi_persian.django", "testapp"]
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
USE_I18N = True
USE_TZ = True
LANGUAGE_CODE = "en"
DEFAULT_AUTO_FIELD = "django.db.models.AutoField"
