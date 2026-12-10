
from django.urls import path
from . import views

urlpatterns = [
    # Customer APIs
    path('customers/', views.customer_list, name='customer_list'),
    path('customers/add/', views.add_customer, name='add_customer'),
    path('customers/change-plan/', views.change_customer_plan, name='change_customer_plan'),
    path('customers/update/<int:customer_id>/', views.update_customer, name='update_customer'),
    path('customers/delete/<int:customer_id>/', views.delete_customer, name='delete_customer'),
    path('customers/<int:customer_id>/', views.customer_detail, name='customer_detail'),

    # Agent APIs
    path('agent/search/', views.search_customer, name='search_customer'),

    # Service Request APIs
    path('service-requests/', views.service_request_list, name='service_request_list'),
    path('service-requests/create/', views.create_service_request, name='create_service_request'),
    path('service-requests/update/', views.update_request_status, name='update_request_status'),
    path('service-requests/track/<str:ticket_id>/', views.track_service_request, name='track_service_request'),

    # Mobile Plan APIs
    path('plans/', views.plan_list, name='plan_list'),
    path('plans/add/', views.add_plan, name='add_plan'),
    path('plans/update/<int:plan_id>/', views.update_plan, name='update_plan'),
    path('plans/delete/<int:plan_id>/', views.delete_plan, name='delete_plan'),

    # Add-on APIs
    path('addons/', views.addon_list, name='addon_list'),
    path('addons/add/', views.add_addon, name='add_addon'),
    path('addons/update/<int:addon_id>/', views.update_addon, name='update_addon'),
    path('addons/delete/<int:addon_id>/', views.delete_addon, name='delete_addon'),

    # Add-on Purchase APIs
    path('addons/purchase/', views.purchase_addon, name='purchase_addon'),
    path('addons/purchase-history/<int:customer_id>/', views.addon_purchase_history, name='addon_purchase_history'),

    # Product Admin page
    path('product-admin/', views.product_admin, name='product_admin'),

    # Payment APIs
    path('payments/make/', views.make_payment, name='make_payment'),
    path('payments/history/<int:customer_id>/', views.payment_history, name='payment_history'),

    path(
    'complaints/',
    views.create_complaint,
    name='create_complaint'
),
]
