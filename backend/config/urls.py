from django.contrib import admin
from django.shortcuts import redirect
from django.urls import path

from appointments.views import (
    admin_appointment_detail,
    admin_appointments_collection,
    admin_login,
    admin_me,
    create_appointment,
    health_check,
)

urlpatterns = [
    path('', lambda request: redirect('http://localhost:5173/admin', permanent=False)),
    path('django-admin/', admin.site.urls),
    path('api/health/', health_check, name='api-health'),
    path('api/appointments/', create_appointment, name='api-create-appointment'),
    path('api/admin/login/', admin_login, name='api-admin-login'),
    path('api/admin/me/', admin_me, name='api-admin-me'),
    path('api/admin/appointments/', admin_appointments_collection, name='api-admin-appointments'),
    path('api/admin/appointments/<int:pk>/', admin_appointment_detail, name='api-admin-appointment-detail'),
]
