
from django.db import models


# CUSTOMER MODEL
class Customer(models.Model):
    name = models.CharField(max_length=100)
    mobile_number = models.CharField(max_length=15, unique=True)
    email = models.EmailField(blank=True)
    current_plan = models.CharField(max_length=100)
    account_balance = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )
    data_used = models.FloatField(default=0)

    def __str__(self):
        return self.name


# SERVICE REQUEST MODEL
class ServiceRequest(models.Model):
    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE
    )
    ticket_id = models.CharField(max_length=20, unique=True)
    request_type = models.CharField(max_length=100)

    priority = models.CharField(
        max_length=20,
        choices=[
            ("High", "High"),
            ("Medium", "Medium"),
            ("Low", "Low")
        ]
    )

    status = models.CharField(
        max_length=20,
        choices=[
            ("Pending", "Pending"),
            ("In Progress", "In Progress"),
            ("Resolved", "Resolved")
        ],
        default="Pending"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.ticket_id


# MOBILE PLAN MODEL
class Plan(models.Model):
    plan_name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    data_limit = models.FloatField()
    validity_days = models.IntegerField()
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.plan_name


# ADD-ON MODEL
class AddOn(models.Model):
    addon_name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    extra_data = models.FloatField(default=0)
    validity_days = models.IntegerField(default=30)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.addon_name


# MOCK PAYMENT MODEL
class Payment(models.Model):
    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE
    )
    transaction_id = models.CharField(
        max_length=30,
        unique=True
    )
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    payment_method = models.CharField(
        max_length=30,
        default="UPI"
    )
    status = models.CharField(
        max_length=20,
        choices=[
            ("Success", "Success"),
            ("Failed", "Failed")
        ],
        default="Success"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.transaction_id


# CUSTOMER ADD-ON PURCHASE MODEL
class AddOnPurchase(models.Model):
    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE
    )
    addon = models.ForeignKey(
        AddOn,
        on_delete=models.CASCADE
    )
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    status = models.CharField(
        max_length=20,
        default="Success"
    )
    purchased_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer.name} - {self.addon.addon_name}"


# CUSTOMER COMPLAINT MODEL
class Complaint(models.Model):
    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE
    )
    ticket_id = models.CharField(
        max_length=20,
        unique=True
    )
    category = models.CharField(max_length=100)
    description = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=[
            ("Pending", "Pending"),
            ("In Progress", "In Progress"),
            ("Resolved", "Resolved")
        ],
        default="Pending"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.ticket_id
