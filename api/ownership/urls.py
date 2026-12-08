from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter(trailing_slash=False)
router.include_root_view = False
router.register("registrations", views.RegistrationViewSet, basename="own-registration")
router.register("land-watches", views.LandWatchViewSet, basename="own-land-watch")
router.register("watch-checks", views.WatchCheckViewSet, basename="own-watch-check")
router.register("watch-alerts", views.WatchAlertViewSet, basename="own-watch-alert")

urlpatterns = [*router.urls]
