# Creates the Landmark React + Django project in the current folder.
# Run from D:\intern-to-developer\landmark-residential-prototype
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding $false
function W([string]$rel, [string]$text) {
  $full = Join-Path $PWD.Path $rel
  $dir = Split-Path $full -Parent
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  [System.IO.File]::WriteAllText($full, $text, $utf8)
  Write-Host ('created ' + $rel)
}

$t = @'
node_modules/
dist/
__pycache__/
*.pyc
backend/db.sqlite3
backend/media/
backend/staticfiles/
.env
.venv/
'@
W '.gitignore' ($t + [Environment]::NewLine)

$t = @'
# Landmark Residential Construction: React + Django REST

```
landmark/
  backend/    Django + Django REST Framework API (SQLite)
  frontend/   React (Vite) website
```

The site text, companies, projects and contact details come from the database, so you edit them in the Django admin and never touch the React code. Enquiries from the contact form are saved in the database.

## 1. Start the backend (Terminal 1)

You need Python 3.10 or newer.

```bash
cd backend
python -m venv .venv
# Windows:  .venv\Scripts\activate        Mac/Linux:  source .venv/bin/activate
pip install -r requirements.txt

python manage.py makemigrations website
python manage.py migrate
python manage.py seed_data          # fills in the demo content
python manage.py createsuperuser    # your admin login
python manage.py runserver
```

- API: http://127.0.0.1:8000/api/site/
- Admin: http://127.0.0.1:8000/admin/

## 2. Start the frontend (Terminal 2)

You need Node.js 18 or newer.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` to Django, so there are no CORS problems in development.

## API

| Method | URL | What it does |
|---|---|---|
| GET | `/api/site/` | Settings, principles, companies and projects in one response |
| GET | `/api/companies/` | Active group companies |
| GET | `/api/projects/` | Active projects |
| POST | `/api/enquiries/` | Save an enquiry: `name`, `email`, `phone` (optional), `message` |

Enquiry rules: name 2+ characters, valid email, message 10+ characters, limit of 5 per hour per visitor, and a hidden honeypot field that quietly drops bot submissions.

## Editing the site

Log in to `/admin/`:
- **Site settings**: headline, intro text, office location, phone, email
- **Principles / Group companies / Projects**: add, reorder or hide (untick "Is active"). Projects can use an uploaded photo or an image URL.
- **Enquiries**: read what customers sent and tick "Is read"

To get an email for each enquiry, set `ENQUIRY_NOTIFY_EMAIL` (or fill the email in Site settings) and the `EMAIL_*` values in `backend/.env.example`. Until then, emails print in the backend terminal.

## Tests

```bash
cd backend
python manage.py test
```

## Going live

Backend: set `DJANGO_DEBUG=0`, a long random `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS` (your API domain) and `CORS_ALLOWED_ORIGINS` (your website address). Run with gunicorn, switch from SQLite to PostgreSQL if you expect traffic, run `python manage.py collectstatic`, and serve `/media/` from your host or cloud storage.

Frontend: set `VITE_API_URL` to your API address, run `npm run build`, and upload the `dist/` folder to any static host (Netlify, Vercel, Cloudflare Pages).
'@
W 'README.md' ($t + [Environment]::NewLine)

$t = @'
# Copy to .env values into your shell or hosting dashboard (Django reads real environment variables).
DJANGO_DEBUG=1
DJANGO_SECRET_KEY=change-me-in-production
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
# Optional: email a copy of every enquiry to the business
ENQUIRY_NOTIFY_EMAIL=
EMAIL_HOST=
EMAIL_PORT=587
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
DEFAULT_FROM_EMAIL=noreply@example.com
'@
W 'backend/.env.example' ($t + [Environment]::NewLine)

$t = @'
'@
W 'backend/config/__init__.py' ''

$t = @'
import os
from django.core.asgi import get_asgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
application = get_asgi_application()
'@
W 'backend/config/asgi.py' ($t + [Environment]::NewLine)

$t = @'
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def env_list(name, default=""):
    return [x.strip() for x in os.environ.get(name, default).split(",") if x.strip()]


DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY")
if not SECRET_KEY:
    if DEBUG:
        SECRET_KEY = "dev-only-insecure-key-do-not-use-in-production"
    else:
        raise RuntimeError("Set DJANGO_SECRET_KEY when DJANGO_DEBUG=0")

ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "website",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ]
        },
    }
]

WSGI_APPLICATION = "config.wsgi.application"

DATABASES = {
    "default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"]
    + (["rest_framework.renderers.BrowsableAPIRenderer"] if DEBUG else []),
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_THROTTLE_RATES": {"enquiry": "5/hour"},
}

# The React site calls this API from another origin during development.
CORS_ALLOWED_ORIGINS = env_list(
    "CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)

# Enquiry emails are printed in the terminal unless SMTP settings are provided.
ENQUIRY_NOTIFY_EMAIL = os.environ.get("ENQUIRY_NOTIFY_EMAIL", "")
DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL", "noreply@example.com")
if os.environ.get("EMAIL_HOST"):
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    EMAIL_HOST = os.environ["EMAIL_HOST"]
    EMAIL_PORT = int(os.environ.get("EMAIL_PORT", "587"))
    EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "")
    EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "")
    EMAIL_USE_TLS = True
else:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

if not DEBUG:
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 31536000
'@
W 'backend/config/settings.py' ($t + [Environment]::NewLine)

$t = @'
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "Landmark administration"
admin.site.site_title = "Landmark admin"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("website.urls")),
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
'@
W 'backend/config/urls.py' ($t + [Environment]::NewLine)

$t = @'
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
application = get_wsgi_application()
'@
W 'backend/config/wsgi.py' ($t + [Environment]::NewLine)

$t = @'
#!/usr/bin/env python
import os
import sys


def main():
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    from django.core.management import execute_from_command_line
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
'@
W 'backend/manage.py' ($t + [Environment]::NewLine)

$t = @'
Django>=5.0,<6.0
djangorestframework>=3.15
django-cors-headers>=4.3
Pillow>=10.0
'@
W 'backend/requirements.txt' ($t + [Environment]::NewLine)

$t = @'
'@
W 'backend/website/__init__.py' ''

$t = @'
from django.contrib import admin

from .models import Company, Enquiry, Principle, Project, SiteSettings


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Principle)
class PrincipleAdmin(admin.ModelAdmin):
    list_display = ["title", "order"]
    list_editable = ["order"]


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ["name", "order", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "order", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = ["name", "email", "phone", "created_at", "is_read"]
    list_filter = ["is_read", "created_at"]
    list_editable = ["is_read"]
    search_fields = ["name", "email", "message"]
    readonly_fields = ["name", "email", "phone", "message", "created_at"]

    def has_add_permission(self, request):
        return False
'@
W 'backend/website/admin.py' ($t + [Environment]::NewLine)

$t = @'
from django.apps import AppConfig


class WebsiteConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "website"
'@
W 'backend/website/apps.py' ($t + [Environment]::NewLine)

$t = @'
'@
W 'backend/website/management/__init__.py' ''

$t = @'
'@
W 'backend/website/management/commands/__init__.py' ''

$t = @'
from django.core.management.base import BaseCommand

from website.models import Company, Principle, Project, SiteSettings

U = "https://images.unsplash.com/"


class Command(BaseCommand):
    help = "Fill the database with the demo Landmark content (safe to run again)."

    def handle(self, *args, **options):
        s = SiteSettings.load()
        s.hero_image_url = U + "photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=85"
        s.about_image_url = U + "photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"
        s.projects_text = (
            "Sample project cards for the prototype. Replace these with Landmark’s real "
            "completed projects and photographs."
        )
        s.office_location = "Hilite Business Park, 123 Main Street, Calicut"
        s.phone = "+91 8156 100 100"
        s.email = "info@landmarkresidential.com"
        s.save()

        if not Principle.objects.exists():
            for i, t in enumerate(["Personal approach", "Quality focused", "Clear communication"]):
                Principle.objects.create(title=t, order=i)

        if not Company.objects.exists():
            Company.objects.bulk_create([
                Company(order=0, name="Landmark Exports", description="Our planning and design company. Practical layouts and design coordination shaped around your needs, site, and budget."),
                Company(order=1, name="Landmark Technologies", description="Our home construction company. Residential building with attention to materials, workmanship, and project progress."),
                Company(order=2, name="Landmark Ventures", description="Our renovation and finishing company. Upgrades and finishing details that make your space feel complete."),
            ])

        if not Project.objects.exists():
            Project.objects.bulk_create([
                Project(order=0, title="Contemporary Residence", category="Modern exterior concept · Residential", image_alt="Contemporary family home", image_url=U + "photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80"),
                Project(order=1, title="Warm Family Interior", category="Interior concept · Living space", image_alt="Bright modern living room", image_url=U + "photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80"),
                Project(order=2, title="Garden Home", category="Residential concept · Outdoor living", image_alt="Modern home with landscaped garden", image_url=U + "photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80"),
            ])
        self.stdout.write(self.style.SUCCESS("Demo content ready."))
'@
W 'backend/website/management/commands/seed_data.py' ($t + [Environment]::NewLine)

$t = @'
from django.db import models


class SiteSettings(models.Model):
    """One editable row that holds the site's headline text and contact details."""

    brand_name = models.CharField(max_length=80, default="LANDMARK")
    brand_tagline = models.CharField(max_length=80, default="RESIDENTIAL CONSTRUCTION")

    hero_eyebrow = models.CharField(max_length=120, default="Building spaces. Creating futures.")
    hero_title = models.CharField(
        max_length=160, default="Your vision.\nOur commitment.", help_text="Use a new line to break the headline."
    )
    hero_text = models.TextField(
        default="Thoughtfully planned homes, dependable construction, and quality workmanship — "
        "bringing your dream home to life, one detail at a time."
    )
    hero_image_url = models.URLField(max_length=500, blank=True)

    about_title = models.CharField(max_length=160, default="Homes designed around the way you live.")
    about_text_1 = models.TextField(
        default="Landmark Residential Construction is the parent company of a group of specialist "
        "companies, focused on practical design, careful planning, and quality execution."
    )
    about_text_2 = models.TextField(
        default="From the first conversation to the finishing touches, our approach puts clear "
        "communication, thoughtful decisions, and customer confidence first."
    )
    about_image_url = models.URLField(max_length=500, blank=True)

    companies_title = models.CharField(max_length=160, default="One group. Three specialist companies.")
    companies_text = models.TextField(
        default="Landmark Residential Construction is the parent company. Each group company looks "
        "after one important stage of your home project."
    )
    projects_title = models.CharField(max_length=160, default="Ideas for the place you call home.")
    projects_text = models.TextField(blank=True)

    contact_title = models.CharField(max_length=160, default="Let’s talk about your project.")
    contact_text = models.TextField(
        default="Tell us a little about your plans. We’ll be happy to discuss the next step."
    )
    office_location = models.CharField(max_length=200, blank=True)
    phone = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)

    class Meta:
        verbose_name = "site settings"
        verbose_name_plural = "site settings"

    def save(self, *args, **kwargs):
        self.pk = 1  # keep a single row
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return "Site settings"


class Principle(models.Model):
    title = models.CharField(max_length=80)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class Company(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name_plural = "group companies"

    def __str__(self):
        return self.name


class Project(models.Model):
    title = models.CharField(max_length=120)
    category = models.CharField(max_length=120, blank=True, help_text="e.g. Modern exterior concept · Residential")
    image = models.ImageField(upload_to="projects/", blank=True)
    image_url = models.URLField(max_length=500, blank=True, help_text="Used when no image is uploaded.")
    image_alt = models.CharField(max_length=160, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class Enquiry(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    message = models.TextField(max_length=3000)
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "enquiries"

    def __str__(self):
        return f"{self.name} ({self.created_at:%d %b %Y})"
'@
W 'backend/website/models.py' ($t + [Environment]::NewLine)

$t = @'
from rest_framework import serializers

from .models import Company, Enquiry, Principle, Project, SiteSettings


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        exclude = ["id"]


class PrincipleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Principle
        fields = ["id", "title"]


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ["id", "name", "description"]


class ProjectSerializer(serializers.ModelSerializer):
    image_src = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ["id", "title", "category", "image_src", "image_alt"]

    def get_image_src(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class EnquirySerializer(serializers.ModelSerializer):
    # Honeypot: real visitors never see or fill this field.
    website = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Enquiry
        fields = ["name", "email", "phone", "message", "website"]

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Enter your name.")
        return value

    def validate_message(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError("Tell us a little more, at least 10 characters.")
        return value
'@
W 'backend/website/serializers.py' ($t + [Environment]::NewLine)

$t = @'
from django.core import mail
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from .models import Company, Enquiry, Project


class ApiTests(APITestCase):
    def setUp(self):
        cache.clear()  # reset throttle counters

    def test_site_returns_active_content_only(self):
        Company.objects.create(name="A", description="x", order=1)
        Company.objects.create(name="Hidden", description="x", is_active=False)
        Project.objects.create(title="P", image_url="https://example.com/a.jpg")
        res = self.client.get("/api/site/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual([c["name"] for c in res.data["companies"]], ["A"])
        self.assertEqual(res.data["projects"][0]["image_src"], "https://example.com/a.jpg")
        self.assertIn("hero_title", res.data["settings"])

    def test_enquiry_is_saved(self):
        res = self.client.post("/api/enquiries/", {
            "name": "Asha", "email": "asha@example.com", "message": "I want a two storey home."}, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Enquiry.objects.count(), 1)

    def test_enquiry_validation_errors(self):
        res = self.client.post("/api/enquiries/", {"name": "A", "email": "nope", "message": "hi"}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(set(res.data), {"name", "email", "message"})

    def test_honeypot_saves_nothing(self):
        res = self.client.post("/api/enquiries/", {
            "name": "Bot", "email": "b@example.com", "message": "buy cheap things now", "website": "http://spam"}, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Enquiry.objects.count(), 0)

    @override_settings(ENQUIRY_NOTIFY_EMAIL="owner@example.com")
    def test_notification_email(self):
        self.client.post("/api/enquiries/", {
            "name": "Asha", "email": "asha@example.com", "message": "I want a two storey home."}, format="json")
        self.assertEqual(len(mail.outbox), 1)

    def test_throttle(self):
        payload = {"name": "Asha", "email": "asha@example.com", "message": "I want a two storey home."}
        codes = [self.client.post("/api/enquiries/", payload, format="json").status_code for _ in range(6)]
        self.assertEqual(codes[-1], 429)
'@
W 'backend/website/tests.py' ($t + [Environment]::NewLine)

$t = @'
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CompanyViewSet, EnquiryCreateView, ProjectViewSet, SiteView

router = DefaultRouter()
router.register("companies", CompanyViewSet, basename="company")
router.register("projects", ProjectViewSet, basename="project")

urlpatterns = [
    path("site/", SiteView.as_view(), name="site"),
    path("enquiries/", EnquiryCreateView.as_view(), name="enquiry-create"),
    path("", include(router.urls)),
]
'@
W 'backend/website/urls.py' ($t + [Environment]::NewLine)

$t = @'
from django.conf import settings
from django.core.mail import send_mail
from rest_framework import generics, status, viewsets
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import Company, Enquiry, Principle, Project, SiteSettings
from .serializers import (
    CompanySerializer,
    EnquirySerializer,
    PrincipleSerializer,
    ProjectSerializer,
    SiteSettingsSerializer,
)


class SiteView(APIView):
    """Everything the home page needs in a single request."""

    def get(self, request):
        ctx = {"request": request}
        return Response(
            {
                "settings": SiteSettingsSerializer(SiteSettings.load()).data,
                "principles": PrincipleSerializer(Principle.objects.all(), many=True).data,
                "companies": CompanySerializer(Company.objects.filter(is_active=True), many=True).data,
                "projects": ProjectSerializer(
                    Project.objects.filter(is_active=True), many=True, context=ctx
                ).data,
            }
        )


class CompanyViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Company.objects.filter(is_active=True)
    serializer_class = CompanySerializer
    pagination_class = None


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Project.objects.filter(is_active=True)
    serializer_class = ProjectSerializer
    pagination_class = None


class EnquiryCreateView(generics.CreateAPIView):
    serializer_class = EnquirySerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "enquiry"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        thanks = {"detail": "Thank you. We have received your enquiry and will be in touch soon."}

        if serializer.validated_data.get("website"):  # honeypot filled: a bot
            return Response(thanks, status=status.HTTP_201_CREATED)

        data = {k: v for k, v in serializer.validated_data.items() if k != "website"}
        enquiry = Enquiry.objects.create(**data)
        self._notify(enquiry)
        return Response(thanks, status=status.HTTP_201_CREATED)

    @staticmethod
    def _notify(enquiry):
        to = settings.ENQUIRY_NOTIFY_EMAIL or SiteSettings.load().email
        if not to:
            return
        body = (
            f"Name: {enquiry.name}\nEmail: {enquiry.email}\nPhone: {enquiry.phone or '-'}\n\n"
            f"{enquiry.message}"
        )
        send_mail(
            f"New website enquiry from {enquiry.name}",
            body,
            settings.DEFAULT_FROM_EMAIL,
            [to],
            fail_silently=True,  # never lose the enquiry because email failed
        )
'@
W 'backend/website/views.py' ($t + [Environment]::NewLine)

$t = @'
# Leave empty in development (the Vite proxy forwards /api to Django).
# In production set it to your API address, e.g. https://api.example.com
VITE_API_URL=
'@
W 'frontend/.env.example' ($t + [Environment]::NewLine)

$t = @'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Landmark Residential Construction — thoughtful homes, built with care." />
    <title>Landmark Residential Construction</title>
    <script>
      // Set the theme before React loads so the page never flashes the wrong colours.
      (function () {
        var saved = null;
        try { saved = localStorage.getItem('landmark-theme'); } catch (e) {}
        var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      })();
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
'@
W 'frontend/index.html' ($t + [Environment]::NewLine)

$t = @'
{
  "name": "landmark-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.0"
  }
}
'@
W 'frontend/package.json' ($t + [Environment]::NewLine)

$t = @'
import { useCallback, useEffect, useState } from 'react';
import { getSite } from './api';
import { useReveal, useTheme } from './hooks';
import Header from './components/Header.jsx';
import { Hero, About, Companies, Projects } from './components/Sections.jsx';
import Contact from './components/Contact.jsx';

export default function App() {
  const { theme, toggle } = useTheme();
  const [site, setSite] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    getSite().then(setSite).catch((e) => setError(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);
  useReveal(Boolean(site));

  if (error) {
    return (
      <div className="state" role="alert">
        <h1>We couldn’t load the page</h1>
        <p>{error}</p>
        <button className="btn" onClick={load}>Try again</button>
      </div>
    );
  }
  if (!site) {
    return <div className="state" role="status"><p>Loading…</p></div>;
  }

  const { settings: s, principles, companies, projects } = site;
  return (
    <>
      <Header settings={s} theme={theme} onToggleTheme={toggle} />
      <main>
        <Hero s={s} />
        <About s={s} principles={principles} />
        <Companies s={s} companies={companies} />
        <Projects s={s} projects={projects} />
        <Contact s={s} />
      </main>
      <footer>
        <div className="container">
          <span>© {new Date().getFullYear()} Landmark Residential Construction</span>
          <span>Prototype website · Group company names are demo placeholders</span>
        </div>
      </footer>
    </>
  );
}
'@
W 'frontend/src/App.jsx' ($t + [Environment]::NewLine)

$t = @'
// Empty in development (Vite proxies /api to Django). Set VITE_API_URL for production.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0, {});
  }

  let body = null;
  try { body = await res.json(); } catch { /* empty or non-JSON body */ }

  if (!res.ok) {
    const message =
      res.status === 429
        ? 'You have sent several enquiries recently. Please try again later.'
        : body?.detail || 'Something went wrong. Please try again.';
    throw new ApiError(message, res.status, body && typeof body === 'object' ? body : {});
  }
  return body;
}

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields; // field-level errors from Django REST Framework
  }
}

export const getSite = () => request('/api/site/');
export const sendEnquiry = (data) =>
  request('/api/enquiries/', { method: 'POST', body: JSON.stringify(data) });
'@
W 'frontend/src/api.js' ($t + [Environment]::NewLine)

$t = @'
import { useState } from 'react';
import { sendEnquiry } from '../api';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };
const first = (v) => (Array.isArray(v) ? v[0] : v);

export default function Contact({ s }) {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: 'idle', message: '', fields: {} });

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setStatus({ state: 'sending', message: '', fields: {} });
    try {
      const res = await sendEnquiry(form);
      setForm(EMPTY);
      setStatus({ state: 'done', message: res.detail, fields: {} });
    } catch (err) {
      const hasFields = Object.keys(err.fields || {}).some((k) => k !== 'detail');
      setStatus({
        state: 'error',
        message: hasFields ? 'Please fix the highlighted fields.' : err.message,
        fields: err.fields || {},
      });
    }
  }

  const fieldError = (name) => first(status.fields[name]);
  const input = (name, props) => (
    <div className="field">
      <input
        name={name}
        value={form[name]}
        onChange={update}
        aria-label={props.placeholder}
        aria-invalid={Boolean(fieldError(name))}
        {...props}
      />
      {fieldError(name) && <span className="err">{fieldError(name)}</span>}
    </div>
  );

  return (
    <section className="contact" id="contact">
      <div className="container contact-grid">
        <div className="reveal left">
          <div className="section-heading">
            <div className="eyebrow">Get in touch</div>
            <h2>{s.contact_title}</h2>
            <p>{s.contact_text}</p>
          </div>
          <div className="contact-details">
            <p><strong>Company:</strong> Landmark Residential Construction</p>
            <p><strong>Location:</strong> {s.office_location || 'Add your office location'}</p>
            <p><strong>Phone:</strong> {s.phone || 'Add your contact number'}</p>
            <p><strong>Email:</strong> {s.email || 'Add your business email'}</p>
          </div>
        </div>

        <form className="reveal right" onSubmit={submit} noValidate>
          {input('name', { type: 'text', placeholder: 'Your name', autoComplete: 'name', required: true })}
          {input('email', { type: 'email', placeholder: 'Email address', autoComplete: 'email', required: true })}
          {input('phone', { type: 'tel', placeholder: 'Phone number (optional)', autoComplete: 'tel' })}
          <div className="field">
            <textarea
              name="message"
              value={form.message}
              onChange={update}
              placeholder="Tell us about your project"
              aria-label="Tell us about your project"
              aria-invalid={Boolean(fieldError('message'))}
              required
            />
            {fieldError('message') && <span className="err">{fieldError('message')}</span>}
          </div>
          {/* Honeypot: hidden from people, filled in by bots */}
          <input className="hp" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="btn" type="submit" disabled={status.state === 'sending'}>
            {status.state === 'sending' ? 'Sending…' : 'Send Enquiry'}
          </button>
          <p className={`form-message ${status.state}`} aria-live="polite">{status.message}</p>
        </form>
      </div>
    </section>
  );
}
'@
W 'frontend/src/components/Contact.jsx' ($t + [Environment]::NewLine)

$t = @'
import { useEffect, useState } from 'react';
import { useActiveSection } from '../hooks';

const LINKS = [
  ['home', 'Home'],
  ['about', 'About'],
  ['companies', 'Our Companies'],
  ['projects', 'Projects'],
  ['contact', 'Contact'],
];
const IDS = LINKS.map(([id]) => id);

export default function Header({ settings, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const active = useActiveSection(IDS, true);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 20);
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dark = theme === 'dark';
  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <header className={scrolled ? 'scrolled' : ''}>
        <div className="container nav">
          <a className="brand" href="#home">
            {settings.brand_name} <span>{settings.brand_tagline}</span>
          </a>
          <div className="nav-right">
            <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
              {LINKS.map(([id, label]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={active === id ? 'active' : ''}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              ))}
            </nav>
            <button
              className="theme-btn"
              onClick={onToggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <button
              className="menu-btn"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
            >
              {open ? '×' : '☰'}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
'@
W 'frontend/src/components/Header.jsx' ($t + [Environment]::NewLine)

$t = @'
const bg = (url) => (url ? { '--img': `url(${JSON.stringify(url)})` } : undefined);

export function Hero({ s }) {
  const lines = s.hero_title.split('\n');
  return (
    <section className="hero" id="home" style={bg(s.hero_image_url)}>
      <div className="container hero-content">
        <div className="eyebrow">{s.hero_eyebrow}</div>
        <h1>
          {lines.map((line, i) => (
            <span key={i}>{line}{i < lines.length - 1 && <br />}</span>
          ))}
        </h1>
        <p>{s.hero_text}</p>
        <div><a className="btn" href="#contact">Discuss Your Project</a></div>
      </div>
      <div className="scroll-hint" aria-hidden="true" />
    </section>
  );
}

export function About({ s, principles }) {
  return (
    <section id="about">
      <div className="container about-grid">
        <div className="about-image reveal left" style={bg(s.about_image_url)} role="img" aria-label="Modern residential home interior" />
        <div className="about-copy reveal right">
          <div className="eyebrow">About Landmark</div>
          <h2>{s.about_title}</h2>
          <p>{s.about_text_1}</p>
          <p>{s.about_text_2}</p>
          <div className="stats">
            {principles.map((p) => (
              <div className="stat" key={p.id}><span>{p.title}</span></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Companies({ s, companies }) {
  return (
    <section className="services" id="companies">
      <div className="container">
        <div className="section-heading reveal">
          <div className="eyebrow">The Landmark group</div>
          <h2>{s.companies_title}</h2>
          <p>{s.companies_text}</p>
        </div>
        <div className="card-grid">
          {companies.map((c, i) => (
            <article className="card reveal" style={{ '--d': `${i * 0.15}s` }} key={c.id}>
              <div className="number">{String(i + 1).padStart(2, '0')} / GROUP COMPANY</div>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Projects({ s, projects }) {
  return (
    <section id="projects">
      <div className="container">
        <div className="section-heading reveal">
          <div className="eyebrow">Selected work</div>
          <h2>{s.projects_title}</h2>
          {s.projects_text && <p>{s.projects_text}</p>}
        </div>
        <div className="project-grid">
          {projects.map((p, i) => (
            <article className="project reveal" style={{ '--d': `${i * 0.15}s` }} key={p.id}>
              <div className="img-wrap">
                {p.image_src && <img src={p.image_src} alt={p.image_alt || p.title} loading="lazy" />}
              </div>
              <div className="project-info">
                <h3>{p.title}</h3>
                <p>{p.category}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
'@
W 'frontend/src/components/Sections.jsx' ($t + [Environment]::NewLine)

$t = @'
import { useCallback, useEffect, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('landmark-theme', next); } catch { /* storage unavailable */ }
      return next;
    });
  }, []);

  return { theme, toggle };
}

// Fades elements with the "reveal" class in as they scroll into view.
export function useReveal(ready) {
  useEffect(() => {
    if (!ready) return undefined;
    const els = document.querySelectorAll('.reveal:not(.show)');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('show'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('show');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ready]);
}

// Returns the id of the section currently in the middle of the screen.
export function useActiveSection(ids, ready) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!ready) return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids, ready]);
  return active;
}
'@
W 'frontend/src/hooks.js' ($t + [Environment]::NewLine)

$t = @'
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
'@
W 'frontend/src/main.jsx' ($t + [Environment]::NewLine)

$t = @'
:root {
  --navy: #172b3a; --green: #b6c99b; --bg: #ffffff; --cream: #f6f4ee; --card: #ffffff;
  --ink: #263238; --muted: #657176; --heading: #172b3a; --header: rgba(255,255,255,.92);
  --accent: #78945d; --eyebrow: #81966b; --contact: #172b3a; --footer: #10212c; --shadow: rgba(20,40,50,.08);
}
[data-theme="dark"] {
  --bg: #0e1a22; --cream: #13232d; --card: #192d39; --ink: #dbe4e6; --muted: #9fb0b5;
  --heading: #f1f5f2; --header: rgba(14,26,34,.92); --accent: #b6c99b; --eyebrow: #b6c99b;
  --contact: #0a141b; --footer: #060d12; --shadow: rgba(0,0,0,.45);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; scroll-padding-top: 80px; }
body { font-family: Arial, Helvetica, sans-serif; color: var(--ink); line-height: 1.6; background: var(--bg); transition: background .4s, color .4s; }
a { color: inherit; text-decoration: none; }
.container { width: min(1120px, 90%); margin: auto; }
:focus-visible { outline: 3px solid var(--green); outline-offset: 3px; }

.state { min-height: 100vh; display: grid; place-content: center; justify-items: center; gap: 14px; text-align: center; padding: 24px; }
.state h1 { font-size: 1.6rem; margin: 0; color: var(--heading); }
.state p { color: var(--muted); }

.progress { position: fixed; top: 0; left: 0; width: 100%; height: 3px; z-index: 30; background: var(--green); transform-origin: left; }

header { position: sticky; top: 0; z-index: 20; background: var(--header); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); box-shadow: 0 2px 14px rgba(0,0,0,.05); transition: box-shadow .3s, background .4s; }
header.scrolled { box-shadow: 0 6px 24px var(--shadow); }
.nav { min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.brand { font-size: 1.1rem; font-weight: 800; letter-spacing: .04em; color: var(--heading); line-height: 1.2; }
.brand span { display: block; font-size: .68rem; letter-spacing: .19em; color: #78857b; margin-top: 5px; }
.nav-right { display: flex; align-items: center; gap: 18px; }
.nav-links { display: flex; align-items: center; gap: 26px; font-size: .92rem; font-weight: 600; }
.nav-links a { position: relative; padding: 4px 0; transition: color .2s; }
.nav-links a::after { content: ""; position: absolute; left: 0; bottom: -2px; height: 2px; width: 100%; background: var(--accent); transform: scaleX(0); transform-origin: left; transition: transform .3s; }
.nav-links a:hover, .nav-links a.active { color: var(--accent); }
.nav-links a:hover::after, .nav-links a.active::after { transform: scaleX(1); }
.theme-btn { width: 42px; height: 42px; border-radius: 50%; border: 1px solid rgba(120,133,123,.45); background: transparent; font-size: 1.1rem; cursor: pointer; display: grid; place-items: center; transition: transform .35s, background .2s; }
.theme-btn:hover { background: rgba(120,148,93,.18); transform: rotate(25deg); }
.menu-btn { display: none; border: 0; background: none; font-size: 1.7rem; cursor: pointer; color: var(--heading); }

.hero { position: relative; overflow: hidden; min-height: 590px; display: flex; align-items: center; color: #fff; background: var(--navy); }
.hero::before { content: ""; position: absolute; inset: 0; background: var(--img) center/cover; animation: slowzoom 22s ease-in-out infinite alternate; }
.hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(13,29,39,.85), rgba(13,29,39,.25)); }
[data-theme="dark"] .hero::after { background: linear-gradient(90deg, rgba(6,13,18,.92), rgba(6,13,18,.45)); }
@keyframes slowzoom { from { transform: scale(1); } to { transform: scale(1.12); } }
.hero-content { position: relative; z-index: 1; padding: 100px 0; max-width: 680px; }
.hero-content > * { opacity: 0; animation: rise .9s cubic-bezier(.2,.7,.2,1) forwards; }
.hero-content > :nth-child(2) { animation-delay: .2s; } .hero-content > :nth-child(3) { animation-delay: .4s; } .hero-content > :nth-child(4) { animation-delay: .6s; }
@keyframes rise { from { opacity: 0; transform: translateY(34px); } to { opacity: 1; transform: none; } }
.eyebrow { color: var(--green); text-transform: uppercase; letter-spacing: .2em; font-size: .78rem; font-weight: 700; }
h1 { font-size: clamp(2.5rem, 6vw, 4.8rem); line-height: 1.06; margin: 18px 0 22px; }
.hero p { max-width: 560px; font-size: 1.08rem; color: #edf1ee; }
.btn { display: inline-block; margin-top: 30px; padding: 13px 24px; border-radius: 3px; background: var(--green); color: #1e3028; font: inherit; font-weight: 700; border: 0; cursor: pointer; transition: transform .25s, background .25s, box-shadow .25s; }
.btn:hover:not(:disabled) { transform: translateY(-3px); background: #c9d8b4; box-shadow: 0 10px 22px rgba(0,0,0,.25); }
.btn:disabled { opacity: .7; cursor: wait; }
.scroll-hint { position: absolute; z-index: 1; left: 50%; bottom: 22px; width: 24px; height: 40px; border: 2px solid rgba(255,255,255,.6); border-radius: 14px; transform: translateX(-50%); }
.scroll-hint::after { content: ""; position: absolute; left: 50%; top: 7px; width: 4px; height: 8px; margin-left: -2px; background: #fff; border-radius: 2px; animation: wheel 1.6s ease-in-out infinite; }
@keyframes wheel { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(14px); } }

section { padding: 86px 0; }
.section-heading { max-width: 680px; margin-bottom: 38px; }
.section-heading .eyebrow { color: var(--eyebrow); }
h2 { color: var(--heading); font-size: clamp(2rem, 4vw, 3rem); line-height: 1.15; margin: 10px 0 14px; }
.section-heading p, .about-copy p { color: var(--muted); }
.about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 55px; align-items: center; }
.about-image { min-height: 390px; border-radius: 5px; background: var(--img) center/cover; box-shadow: 0 18px 40px var(--shadow); }
.about-copy .eyebrow { color: var(--eyebrow); }
.about-copy p + p { margin-top: 15px; }
.stats { display: flex; gap: 36px; margin-top: 28px; flex-wrap: wrap; }
.stat { border-top: 3px solid var(--green); padding-top: 10px; min-width: 120px; }
.stat span { color: var(--heading); font-size: .95rem; font-weight: 700; }
.services { background: var(--cream); transition: background .4s; }
.card-grid, .project-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
.card { background: var(--card); padding: 30px 26px; border-radius: 5px; box-shadow: 0 8px 25px var(--shadow); border-bottom: 3px solid transparent; transition: transform .35s, box-shadow .35s, border-color .35s, background .4s; }
.card:hover { transform: translateY(-10px); box-shadow: 0 22px 40px var(--shadow); border-bottom-color: var(--green); }
.card .number { color: var(--accent); font-weight: 800; letter-spacing: .1em; }
.card h3 { color: var(--heading); font-size: 1.25rem; margin: 12px 0 8px; }
.card p { color: var(--muted); font-size: .95rem; }
.project { overflow: hidden; border-radius: 5px; background: var(--cream); transition: transform .35s, box-shadow .35s, background .4s; }
.project:hover { transform: translateY(-8px); box-shadow: 0 22px 40px var(--shadow); }
.img-wrap { overflow: hidden; background: var(--card); height: 235px; }
.project img { width: 100%; height: 235px; object-fit: cover; display: block; transition: transform .6s cubic-bezier(.2,.7,.2,1); }
.project:hover img { transform: scale(1.08); }
.project-info { padding: 19px 20px 22px; }
.project-info h3 { color: var(--heading); }
.project-info p { color: var(--muted); font-size: .9rem; }

.contact { background: var(--contact); color: #fff; transition: background .4s; }
.contact h2 { color: #fff; }
.contact .section-heading .eyebrow { color: var(--green); }
.contact .section-heading p, .contact-details p { color: #d0d8d9; }
.contact-grid { display: grid; grid-template-columns: .8fr 1.2fr; gap: 55px; }
.contact-details p { margin: 12px 0; }
form { display: grid; gap: 14px; }
.field { display: grid; gap: 6px; }
input, textarea { width: 100%; padding: 14px 15px; border: 1px solid #52636c; border-radius: 3px; background: rgba(255,255,255,.06); color: #fff; font: inherit; transition: border-color .25s, box-shadow .25s, background .25s; }
input:focus, textarea:focus { outline: none; border-color: var(--green); box-shadow: 0 0 0 3px rgba(182,201,155,.25); background: rgba(255,255,255,.1); }
input[aria-invalid="true"], textarea[aria-invalid="true"] { border-color: #ff9b8f; }
input::placeholder, textarea::placeholder { color: #bdc8ca; }
textarea { min-height: 125px; resize: vertical; }
.err { color: #ffb4ab; font-size: .88rem; }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
form .btn { margin-top: 2px; justify-self: start; }
.form-message { min-height: 24px; font-size: .95rem; color: #dce9ce; }
.form-message.error { color: #ffb4ab; }

footer { padding: 24px 0; background: var(--footer); color: #c6d0d1; font-size: .86rem; }
footer .container { display: flex; justify-content: space-between; gap: 15px; flex-wrap: wrap; }

.reveal { opacity: 0; transform: translateY(36px); transition: opacity .9s ease, transform .9s cubic-bezier(.2,.7,.2,1); transition-delay: var(--d, 0s); }
.reveal.left { transform: translateX(-40px); } .reveal.right { transform: translateX(40px); }
.reveal.show { opacity: 1; transform: none; }
.card.reveal.show, .project.reveal.show { transition: opacity .9s ease, transform .35s, box-shadow .35s, border-color .35s, background .4s; transition-delay: 0s; }

@media (max-width: 800px) {
  .menu-btn { display: block; }
  .nav-links { display: none; position: absolute; top: 76px; left: 0; width: 100%; padding: 20px 5%; background: var(--bg); flex-direction: column; align-items: flex-start; gap: 16px; box-shadow: 0 14px 20px var(--shadow); }
  .nav-links.open { display: flex; }
  .about-grid, .contact-grid { grid-template-columns: 1fr; }
  .card-grid, .project-grid { grid-template-columns: 1fr 1fr; }
  .hero { min-height: 520px; }
}
@media (max-width: 540px) {
  section { padding: 65px 0; }
  .card-grid, .project-grid { grid-template-columns: 1fr; }
  .about-image { min-height: 280px; }
  .hero-content { padding: 75px 0; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .reveal, .hero-content > * { opacity: 1; transform: none; }
  html { scroll-behavior: auto; }
}
'@
W 'frontend/src/styles.css' ($t + [Environment]::NewLine)

$t = @'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, requests to /api and /media are forwarded to Django.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/media': 'http://127.0.0.1:8000',
    },
  },
});
'@
W 'frontend/vite.config.js' ($t + [Environment]::NewLine)

Write-Host ''; Write-Host 'Done. Project files created in frontend and backend.' -ForegroundColor Green
