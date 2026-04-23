from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('', TemplateView.as_view(template_name='index.html'), name='home'),
    path('admin/', admin.site.urls),
    path('user/', include('auth_users.urls')),
    path('work_space/', include('work_space.urls')),
    path('projects/', include('projects.urls')),
    path('apis/', include('apis.urls')),
    # path('dashboard_admin/', include('admin_user.urls')),
]
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)