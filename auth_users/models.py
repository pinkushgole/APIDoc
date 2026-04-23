from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings
from decimal import Decimal


class User(AbstractUser):
    phone_number = models.CharField(max_length=13, blank=True, null=True)
    dob = models.DateField(blank=True, null=True)

    isEmailVerified = models.BooleanField(default=False)
    is_delete = models.BooleanField(default=False)
    bio = models.TextField(max_length=500, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.email


class RegisterOTP(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    otp = models.CharField(max_length=6)
    email = models.EmailField()
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class LoginOTP(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    otp = models.CharField(max_length=6)
    email = models.EmailField()
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)



class Plan(models.Model):

    PLAN_TYPE = [
        ("BASE", "Base"),
        ("UPGRADE", "Upgrade"),
        ("PREMIUM", "Premium"),
    ]

    plan_type = models.CharField(max_length=20, choices=PLAN_TYPE)

    price = models.FloatField(default=0)
    billing_cycle = models.CharField(
        max_length=10,
        choices=[("MONTHLY", "Monthly"), ("YEARLY", "Yearly")],
        default="MONTHLY"
    )

    max_workspace = models.IntegerField(default=1)
    max_projects = models.IntegerField(default=2)
    max_apis = models.IntegerField(default=10)

    has_custom_domain = models.BooleanField(default=False)
    has_analytics = models.BooleanField(default=False)
    has_priority_support = models.BooleanField(default=False)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    

class Subscription(models.Model):

    STATUS = [
        ("ACTIVE", "Active"),
        ("EXPIRED", "Expired"),
        ("CANCELLED", "Cancelled"),
    ]

    user = models.OneToOneField( 
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="subscription"
    )

    plan = models.ForeignKey(Plan, on_delete=models.SET_NULL, null=True)

    status = models.CharField(max_length=20, choices=STATUS, default="ACTIVE")

    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField(null=True, blank=True)

    is_auto_renew = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} - {self.plan}"


class ActivityLog(models.Model):

    ACTIONS = [

        # API
        ("API_CREATED", "API Created"),
        ("API_UPDATED", "API Updated"),
        ("API_DELETED", "API Deleted"),
        ("API_EXECUTED", "API Executed"),

        # PROJECT
        ("PROJECT_CREATED", "Project Created"),
        ("PROJECT_UPDATED", "Project Updated"),
        ("PROJECT_DELETED", "Project Deleted"),

        # WORKSPACE
        ("WORKSPACE_CREATED", "Workspace Created"),
        ("WORKSPACE_UPDATED", "Workspace Updated"),
        ("WORKSPACE_DELETED", "Workspace Deleted"),

        # AUTH
        ("LOGIN", "Login"),
        ("LOGOUT", "Logout"),

        # BILLING
        ("SUBSCRIPTION_CHANGED", "Subscription Changed"),
    ]

    STATUS = [
        ("SUCCESS", "Success"),
        ("FAILED", "Failed"),
        ("INFO", "Info"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        db_index=True
    )

    action = models.CharField(max_length=50, choices=ACTIONS, db_index=True)

    status = models.CharField(max_length=10, choices=STATUS, default="INFO", db_index=True)

    description = models.TextField()

    api = models.ForeignKey("apis.API", null=True, blank=True, on_delete=models.SET_NULL)

    project = models.ForeignKey("projects.Project", null=True, blank=True, on_delete=models.SET_NULL)

    request_data = models.JSONField(null=True, blank=True)
    response_data = models.JSONField(null=True, blank=True)

    response_time = models.FloatField(null=True, blank=True)  # ms
    status_code = models.IntegerField(null=True, blank=True)

    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)

    path = models.CharField(max_length=255, null=True, blank=True)
    method = models.CharField(max_length=10, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(fields=["user", "created_at"]),
            models.Index(fields=["action", "created_at"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self):
        return f"{self.action} - {self.user} ({self.status})"


class Coins(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wallet"
    )

    total_coins = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00")
    )

    locked_coins = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00")
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_coins"
        indexes = [
            models.Index(fields=["user"]),
        ]

    def __str__(self):
        return f"{self.user} - {self.total_coins} coins"