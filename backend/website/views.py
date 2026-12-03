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
