
from django.contrib import admin
from django.urls import path, include
from agents import views

urlpatterns = [
    path('', views.agent_console, name='agent_console'),
    path('admin/', admin.site.urls),
    path('api/', include('agents.urls')),
]
