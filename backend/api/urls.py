from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    # Auth views
    login_view, register_view, logout_view, me_view,
    # Dashboard
    dashboard_stats,
    # ViewSets
    UserViewSet, StudentViewSet, TeacherViewSet, CourseViewSet,
    ScheduleViewSet, CourseEnrollmentViewSet, AcademicRecordViewSet, EnrollmentViewSet, PaymentViewSet,
    DiplomaViewSet, NotificationViewSet
)

# Create router for ViewSets
router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'students', StudentViewSet, basename='student')
router.register(r'teachers', TeacherViewSet, basename='teacher')
router.register(r'courses', CourseViewSet, basename='course')
router.register(r'schedules', ScheduleViewSet, basename='schedule')
router.register(r'course-enrollments', CourseEnrollmentViewSet, basename='course-enrollment')
router.register(r'academic-records', AcademicRecordViewSet, basename='academic-record')
router.register(r'enrollments', EnrollmentViewSet, basename='enrollment')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'diplomas', DiplomaViewSet, basename='diploma')
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    # Authentication endpoints
    path('auth/login/', login_view, name='login'),
    path('auth/register/', register_view, name='register'),
    path('auth/logout/', logout_view, name='logout'),
    path('auth/me/', me_view, name='me'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Dashboard
    path('dashboard/stats/', dashboard_stats, name='dashboard-stats'),
    
    # Router URLs
    path('', include(router.urls)),
]

