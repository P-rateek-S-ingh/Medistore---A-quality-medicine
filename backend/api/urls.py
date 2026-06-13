from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, MedicineViewSet, OrderViewSet, ContactMessageViewSet
from .views import admin_login, admin_logout

router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'medicines', MedicineViewSet, basename='medicine')
router.register(r'orders', OrderViewSet)
router.register(r'contacts', ContactMessageViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', admin_login),    
    path('auth/logout/', admin_logout),
]
