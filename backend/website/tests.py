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
