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
