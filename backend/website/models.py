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
