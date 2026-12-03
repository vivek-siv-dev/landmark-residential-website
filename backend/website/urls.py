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
