from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from api.views import admin_login, admin_logout, check_auth

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
    path('api/auth/login/', admin_login),
    path('api/auth/logout/', admin_logout),
    path('api/auth/check/', check_auth),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
