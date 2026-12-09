from django.contrib import admin
from .models import Customer, ServiceRequest, Plan, AddOn, Payment

admin.site.register(Customer)
admin.site.register(ServiceRequest)
admin.site.register(Plan)
admin.site.register(AddOn)
admin.site.register(Payment)