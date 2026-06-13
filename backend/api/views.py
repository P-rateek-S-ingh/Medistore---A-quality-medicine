from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.db.models import Sum
from datetime import datetime, timedelta

from .models import Category, Medicine, Order, ContactMessage
from .serializers import (
    CategorySerializer, MedicineSerializer,
    OrderSerializer, ContactMessageSerializer
)


# ── Auth ─────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def admin_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    if user and user.is_staff:
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'username': user.username,
            'is_superuser': user.is_superuser,
        })
    return Response(
        {'error': 'Invalid credentials or not an admin.'},
        status=status.HTTP_401_UNAUTHORIZED
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_logout(request):
    request.user.auth_token.delete()
    return Response({'success': True})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_auth(request):
    if request.user.is_staff:
        return Response({
            'authenticated': True,
            'username': request.user.username,
            'is_superuser': request.user.is_superuser,
        })
    return Response({'authenticated': False}, status=status.HTTP_401_UNAUTHORIZED)


# ── Permissions ───────────────────────────────────────────────────────────────

class IsStaffOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated and request.user.is_staff


# ── ViewSets ──────────────────────────────────────────────────────────────────

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsStaffOrReadOnly]


class MedicineViewSet(viewsets.ModelViewSet):
    serializer_class = MedicineSerializer
    permission_classes = [IsStaffOrReadOnly]

    def get_queryset(self):
        qs = Medicine.objects.all()
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        available_only = self.request.query_params.get('available', 'false')
        if available_only.lower() == 'true':
            qs = qs.filter(is_available=True)
        if category:
            qs = qs.filter(category__id=category)
        if search:
            qs = qs.filter(name__icontains=search) | qs.filter(brand__icontains=search)
        return qs

    def get_serializer_context(self):
        return {'request': self.request}


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().order_by('-created_at')
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsStaffOrReadOnly()]

    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        valid = [s[0] for s in Order.STATUS_CHOICES]
        if new_status not in valid:
            return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
        order.status = new_status
        order.save()
        return Response(OrderSerializer(order).data)

    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        today = datetime.now().date()
        week_ago = today - timedelta(days=7)
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status='pending').count()
        today_orders = Order.objects.filter(created_at__date=today).count()
        weekly_revenue = Order.objects.filter(
            created_at__date__gte=week_ago,
            status__in=['confirmed', 'delivered', 'ready']
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        recent_orders = Order.objects.order_by('-created_at')[:5]
        return Response({
            'total_orders': total_orders,
            'pending_orders': pending_orders,
            'today_orders': today_orders,
            'weekly_revenue': float(weekly_revenue),
            'recent_orders': OrderSerializer(recent_orders, many=True).data,
        })


class ContactMessageViewSet(viewsets.ModelViewSet):
    queryset = ContactMessage.objects.all().order_by('-created_at')
    serializer_class = ContactMessageSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsStaffOrReadOnly()]

    @action(detail=True, methods=['patch'])
    def mark_read(self, request, pk=None):
        msg = self.get_object()
        msg.is_read = True
        msg.save()
        return Response({'status': 'marked as read'})
