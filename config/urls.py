
from django.contrib import admin
from django.urls import path, include
from agents import views

urlpatterns = [
    path('', views.agent_console, name='agent_console'),
    path('customer/', views.customer_portal, name='customer_portal'),
    path('admin/', admin.site.urls),
    path('api/', include('agents.urls')),
]
