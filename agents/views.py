
import json
import uuid
from decimal import Decimal, InvalidOperation

from django.http import JsonResponse
from django.shortcuts import render, get_object_or_404
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt
from django.db import transaction

from .models import (
    Customer,
    ServiceRequest,
    Plan,
    AddOn,
    Payment,
    AddOnPurchase,
    Complaint
)


# PAGE VIEWS

def agent_console(request):
    return render(request, 'agents/agent_console.html')


def product_admin(request):
    return render(request, 'agents/product_admin.html')


def customer_portal(request):
    return render(request, 'agents/customer_portal.html')


# CUSTOMER APIs

def customer_list(request):
    customers = Customer.objects.all()
    data = []

    for c in customers:
        data.append({
            "id": c.id,
            "name": c.name,
            "mobile_number": c.mobile_number,
            "email": c.email,
            "current_plan": c.current_plan,
            "account_balance": float(c.account_balance),
            "data_used": c.data_used
        })

    return JsonResponse(data, safe=False)


def search_customer(request):
    mobile = request.GET.get('mobile', '')
    customers = Customer.objects.filter(
        mobile_number__icontains=mobile
    )

    data = [{
        "id": c.id,
        "name": c.name,
        "mobile_number": c.mobile_number,
        "current_plan": c.current_plan,
        "account_balance": float(c.account_balance)
    } for c in customers]

    return JsonResponse(data, safe=False)


def customer_detail(request, customer_id):
    c = get_object_or_404(Customer, id=customer_id)

    return JsonResponse({
        "id": c.id,
        "name": c.name,
        "mobile_number": c.mobile_number,
        "email": c.email,
        "current_plan": c.current_plan,
        "account_balance": float(c.account_balance),
        "data_used": c.data_used
    })


# CUSTOMER PLAN CHANGE API

@csrf_exempt
@require_POST
def change_customer_plan(request):
    try:
        data = json.loads(request.body)

        customer_id = data.get("customer_id")
        new_plan = data.get("plan_name")

        if not customer_id or not new_plan:
            return JsonResponse(
                {"error": "Customer ID and plan name are required"},
                status=400
            )

        customer = get_object_or_404(Customer, id=customer_id)
        customer.current_plan = new_plan
        customer.save()

        return JsonResponse({
            "message": "Plan changed successfully",
            "customer_id": customer.id,
            "current_plan": customer.current_plan
        })

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse(
            {"error": "Invalid plan details"},
            status=400
        )


@csrf_exempt
@require_POST
def add_customer(request):
    try:
        data = json.loads(request.body)

        if not data.get("name") or not data.get("mobile_number"):
            return JsonResponse(
                {"error": "Name and mobile number are required"},
                status=400
            )

        c = Customer.objects.create(
            name=data["name"],
            mobile_number=data["mobile_number"],
            email=data.get("email", ""),
            current_plan=data.get("current_plan", "Basic plan"),
            account_balance=data.get("account_balance", 0),
            data_used=data.get("data_used", 0)
        )

        return JsonResponse({
            "message": "Customer added successfully",
            "customer_id": c.id,
            "name": c.name
        }, status=201)

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse(
            {"error": "Invalid customer details"}, status=400
        )
    except Exception:
        return JsonResponse(
            {"error": "Mobile number may already exist or details are invalid"},
            status=400
        )


@csrf_exempt
@require_POST
def update_customer(request, customer_id):
    try:
        data = json.loads(request.body)
        c = get_object_or_404(Customer, id=customer_id)

        c.name = data.get("name", c.name)
        c.mobile_number = data.get("mobile_number", c.mobile_number)
        c.email = data.get("email", c.email)
        c.current_plan = data.get("current_plan", c.current_plan)
        c.account_balance = data.get("account_balance", c.account_balance)
        c.data_used = data.get("data_used", c.data_used)

        c.save()

        return JsonResponse({
            "message": "Customer updated successfully",
            "customer_id": c.id,
            "name": c.name
        })

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse(
            {"error": "Invalid customer details"}, status=400
        )


@csrf_exempt
@require_POST
def delete_customer(request, customer_id):
    c = get_object_or_404(Customer, id=customer_id)
    c.delete()

    return JsonResponse({
        "message": "Customer deleted successfully",
        "customer_id": customer_id
    })


# COMPLAINT REGISTRATION API

@csrf_exempt
@require_POST
def create_complaint(request):
    try:
        data = json.loads(request.body)

        category = data.get("category")
        description = data.get("description")
        customer_id = data.get("customer_id", 1)

        if not category or not description:
            return JsonResponse({
                "error": "Category and description are required"
            }, status=400)

        customer = get_object_or_404(
            Customer,
            id=customer_id
        )

        complaint = Complaint.objects.create(
            customer=customer,
            ticket_id="CMP" + uuid.uuid4().hex[:8].upper(),
            category=category,
            description=description,
            status="Pending"
        )

        return JsonResponse({
            "message": "Complaint registered successfully",
            "ticket_id": complaint.ticket_id,
            "category": complaint.category,
            "status": complaint.status
        }, status=201)

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({
            "error": "Invalid complaint details"
        }, status=400)


# SERVICE REQUEST APIs

@csrf_exempt
@require_POST
def create_service_request(request):
    try:
        data = json.loads(request.body)

        customer_id = data.get("customer_id")
        request_type = data.get("request_type")
        priority = data.get("priority", "Medium")

        if not customer_id or not request_type:
            return JsonResponse({
                "error": "Customer ID and request type are required"
            }, status=400)

        if priority not in ["High", "Medium", "Low"]:
            return JsonResponse({
                "error": "Invalid priority"
            }, status=400)

        customer = get_object_or_404(Customer, id=customer_id)

        ticket = ServiceRequest.objects.create(
            customer=customer,
            ticket_id="SR" + uuid.uuid4().hex[:8].upper(),
            request_type=request_type,
            priority=priority,
            status="Pending"
        )

        return JsonResponse({
            "message": "Service request submitted successfully",
            "ticket_id": ticket.ticket_id,
            "status": ticket.status
        }, status=201)

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({
            "error": "Invalid request details"
        }, status=400)


# TRACK SERVICE REQUEST AND COMPLAINT API

def track_service_request(request, ticket_id):
    if request.method != "GET":
        return JsonResponse(
            {"error": "GET method required"},
            status=405
        )

    complaint = Complaint.objects.filter(
        ticket_id=ticket_id
    ).first()

    if complaint:
        return JsonResponse({
            "ticket_id": complaint.ticket_id,
            "request_type": complaint.category,
            "priority": "Medium",
            "status": complaint.status,
            "customer": complaint.customer.name
        })

    ticket = get_object_or_404(
        ServiceRequest,
        ticket_id=ticket_id
    )

    return JsonResponse({
        "ticket_id": ticket.ticket_id,
        "request_type": ticket.request_type,
        "priority": ticket.priority,
        "status": ticket.status,
        "customer": ticket.customer.name
    })

def service_request_list(request):
    requests = ServiceRequest.objects.all().order_by("-created_at")
    complaints = Complaint.objects.all().order_by("-created_at")

    data = []

    for item in requests:
        data.append({
            "ticket_id": item.ticket_id,
            "customer": item.customer.name,
            "request_type": item.request_type,
            "priority": item.priority,
            "status": item.status,
            "created_at": item.created_at.strftime("%d-%m-%Y"),
            "record_type": "Service Request"
        })

    for item in complaints:
        data.append({
            "ticket_id": item.ticket_id,
            "customer": item.customer.name,
            "request_type": item.category,
            "priority": "Medium",
            "status": item.status,
            "created_at": item.created_at.strftime("%d-%m-%Y"),
            "record_type": "Complaint"
        })

    return JsonResponse(data, safe=False)
@csrf_exempt
@require_POST

@csrf_exempt
@require_POST
def update_request_status(request):
    try:
        data = json.loads(request.body)
        ticket_id = data.get("ticket_id")
        new_status = data.get("status")

        if not ticket_id:
            return JsonResponse(
                {"error": "Ticket ID is required"},
                status=400
            )

        if new_status not in ["Pending", "In Progress", "Resolved"]:
            return JsonResponse(
                {"error": "Invalid status"},
                status=400
            )

        # First check Complaint
        complaint = Complaint.objects.filter(
            ticket_id=ticket_id
        ).first()

        if complaint:
            complaint.status = new_status
            complaint.save()

            return JsonResponse({
                "message": "Complaint status updated successfully",
                "ticket_id": complaint.ticket_id,
                "status": complaint.status
            })

        # Otherwise update Service Request
        item = get_object_or_404(
            ServiceRequest,
            ticket_id=ticket_id
        )
        item.status = new_status
        item.save()

        return JsonResponse({
            "message": "Service request status updated successfully",
            "ticket_id": item.ticket_id,
            "status": item.status
        })

    except (json.JSONDecodeError, TypeError):
        return JsonResponse(
            {"error": "Invalid JSON data"},
            status=400
        )

# MOBILE PLAN APIs

@csrf_exempt
@require_POST
def add_plan(request):
    try:
        data = json.loads(request.body)

        required = ["plan_name", "price", "data_limit", "validity_days"]

        for field in required:
            if field not in data:
                return JsonResponse(
                    {"error": field + " is required"},
                    status=400
                )

        plan = Plan.objects.create(
            plan_name=data["plan_name"],
            description=data.get("description", ""),
            price=data["price"],
            data_limit=data["data_limit"],
            validity_days=data["validity_days"],
            is_active=data.get("is_active", True)
        )

        return JsonResponse({
            "message": "Plan added successfully",
            "plan_id": plan.id,
            "plan_name": plan.plan_name
        }, status=201)

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({"error": "Invalid plan details"}, status=400)


def plan_list(request):
    plans = Plan.objects.all()

    data = [{
        "id": p.id,
        "plan_name": p.plan_name,
        "description": p.description,
        "price": float(p.price),
        "data_limit": p.data_limit,
        "validity_days": p.validity_days,
        "is_active": p.is_active
    } for p in plans]

    return JsonResponse(data, safe=False)


@csrf_exempt
@require_POST
def update_plan(request, plan_id):
    try:
        data = json.loads(request.body)
        plan = get_object_or_404(Plan, id=plan_id)

        plan.plan_name = data.get("plan_name", plan.plan_name)
        plan.description = data.get("description", plan.description)
        plan.price = data.get("price", plan.price)
        plan.data_limit = data.get("data_limit", plan.data_limit)
        plan.validity_days = data.get("validity_days", plan.validity_days)
        plan.is_active = data.get("is_active", plan.is_active)

        plan.save()

        return JsonResponse({
            "message": "Plan updated successfully",
            "plan_id": plan.id,
            "plan_name": plan.plan_name
        })

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({"error": "Invalid plan details"}, status=400)


@csrf_exempt
@require_POST
def delete_plan(request, plan_id):
    plan = get_object_or_404(Plan, id=plan_id)
    plan.delete()

    return JsonResponse({
        "message": "Plan deleted successfully",
        "plan_id": plan_id
    })


# ADD-ON APIs

@csrf_exempt
@require_POST
def add_addon(request):
    try:
        data = json.loads(request.body)

        if not data.get("addon_name") or "price" not in data:
            return JsonResponse(
                {"error": "Add-on name and price are required"},
                status=400
            )

        addon = AddOn.objects.create(
            addon_name=data["addon_name"],
            description=data.get("description", ""),
            price=data["price"],
            extra_data=data.get("extra_data", 0),
            validity_days=data.get("validity_days", 30),
            is_active=data.get("is_active", True)
        )

        return JsonResponse({
            "message": "Add-on added successfully",
            "addon_id": addon.id,
            "addon_name": addon.addon_name
        }, status=201)

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({"error": "Invalid add-on details"}, status=400)


def addon_list(request):
    addons = AddOn.objects.all()

    data = [{
        "id": a.id,
        "addon_name": a.addon_name,
        "description": a.description,
        "price": float(a.price),
        "extra_data": a.extra_data,
        "validity_days": a.validity_days,
        "is_active": a.is_active
    } for a in addons]

    return JsonResponse(data, safe=False)


@csrf_exempt
@require_POST
def update_addon(request, addon_id):
    try:
        data = json.loads(request.body)
        addon = get_object_or_404(AddOn, id=addon_id)

        addon.addon_name = data.get("addon_name", addon.addon_name)
        addon.description = data.get("description", addon.description)
        addon.price = data.get("price", addon.price)
        addon.extra_data = data.get("extra_data", addon.extra_data)
        addon.validity_days = data.get("validity_days", addon.validity_days)
        addon.is_active = data.get("is_active", addon.is_active)

        addon.save()

        return JsonResponse({
            "message": "Add-on updated successfully",
            "addon_id": addon.id,
            "addon_name": addon.addon_name
        })

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({"error": "Invalid add-on details"}, status=400)


@csrf_exempt
@require_POST
def delete_addon(request, addon_id):
    addon = get_object_or_404(AddOn, id=addon_id)
    addon.delete()

    return JsonResponse({
        "message": "Add-on deleted successfully",
        "addon_id": addon_id
    })


# CUSTOMER ADD-ON PURCHASE API

@csrf_exempt
@require_POST
def purchase_addon(request):
    try:
        data = json.loads(request.body)

        customer_id = data.get("customer_id")
        addon_id = data.get("addon_id")

        if not customer_id or not addon_id:
            return JsonResponse({
                "error": "Customer ID and Add-on ID are required"
            }, status=400)

        customer = get_object_or_404(Customer, id=customer_id)
        addon = get_object_or_404(AddOn, id=addon_id, is_active=True)

        with transaction.atomic():
            purchase = AddOnPurchase.objects.create(
                customer=customer,
                addon=addon,
                amount=addon.price,
                status="Success"
            )

        return JsonResponse({
            "message": "Add-on purchase recorded successfully",
            "purchase_id": purchase.id,
            "customer": customer.name,
            "addon": addon.addon_name,
            "amount": float(purchase.amount),
            "status": purchase.status
        }, status=201)

    except (json.JSONDecodeError, ValueError, TypeError):
        return JsonResponse({
            "error": "Invalid purchase details"
        }, status=400)


# CUSTOMER ADD-ON PURCHASE HISTORY API

def addon_purchase_history(request, customer_id):
    customer = get_object_or_404(Customer, id=customer_id)

    purchases = AddOnPurchase.objects.filter(
        customer=customer
    ).order_by("-purchased_at")

    data = [{
        "purchase_id": item.id,
        "addon": item.addon.addon_name,
        "amount": float(item.amount),
        "status": item.status,
        "purchased_at": item.purchased_at.strftime("%Y-%m-%d %H:%M")
    } for item in purchases]

    return JsonResponse({
        "customer": customer.name,
        "purchases": data
    })


# MOCK PAYMENT API

@csrf_exempt
@require_POST
def make_payment(request):
    try:
        data = json.loads(request.body)

        customer_id = data.get("customer_id")
        amount = Decimal(str(data.get("amount", "")))
        payment_method = data.get("payment_method", "UPI")

        if not customer_id:
            return JsonResponse(
                {"error": "Customer ID is required"},
                status=400
            )

        if not amount.is_finite() or amount <= 0:
            return JsonResponse(
                {"error": "Enter a valid payment amount"},
                status=400
            )

        if amount.as_tuple().exponent < -2:
            return JsonResponse(
                {"error": "Amount can have at most 2 decimal places"},
                status=400
            )

        if payment_method not in ["UPI", "Card", "Net Banking"]:
            return JsonResponse(
                {"error": "Invalid payment method"},
                status=400
            )

        customer = get_object_or_404(Customer, id=customer_id)

        payment = Payment.objects.create(
            customer=customer,
            transaction_id="TXN" + uuid.uuid4().hex[:12].upper(),
            amount=amount,
            payment_method=payment_method,
            status="Success"
        )

        return JsonResponse({
            "message": "Mock payment successful",
            "transaction_id": payment.transaction_id,
            "customer": customer.name,
            "amount": float(payment.amount),
            "payment_method": payment.payment_method,
            "status": payment.status
        }, status=201)

    except (json.JSONDecodeError, InvalidOperation, ValueError, TypeError):
        return JsonResponse(
            {"error": "Invalid payment details"},
            status=400
        )


# PAYMENT HISTORY API

def payment_history(request, customer_id):
    customer = get_object_or_404(Customer, id=customer_id)

    payments = Payment.objects.filter(
        customer=customer
    ).order_by("-created_at")

    data = []

    for payment in payments:
        data.append({
            "transaction_id": payment.transaction_id,
            "amount": float(payment.amount),
            "payment_method": payment.payment_method,
            "status": payment.status,
            "created_at": payment.created_at.strftime(
                "%Y-%m-%d %H:%M"
            )
        })

    return JsonResponse({
        "customer": customer.name,
        "payments": data
    })
