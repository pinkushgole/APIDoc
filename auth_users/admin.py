from django.contrib import admin
from .models import User, RegisterOTP, LoginOTP
from .models import Plan, Subscription
from .models import ActivityLog, Coins



@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = (
        "id", "username", "email", "phone_number", "first_name", "dob",
        "is_active", "is_delete", "bio", "isEmailVerified", "last_login", "created_at", "updated_at"
    )
    search_fields = ("username", "email", "phone_number")
    list_filter = ("is_active", "isEmailVerified", "created_at")
    ordering = ("-created_at",)

@admin.register(RegisterOTP)
class RegisterOTPAdmin(admin.ModelAdmin):
    list_display = (
        "id", "user", "email", "otp", "is_used", "created_at", "updated_at"
    )
    search_fields = ("email", "is_used")
    list_filter = ("is_used", "created_at")
    ordering = ("-created_at",)

@admin.register(LoginOTP)
class LoginOTPAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'email',
        'otp',
        'is_used',
        'created_at',
    )
    list_filter = ('is_used', 'created_at')
    search_fields = ('email', 'user__username')
    readonly_fields = ('created_at', 'updated_at')
    ordering = ('-created_at',)



@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "plan_type",
        "price",
        "billing_cycle",
        "max_workspace",
        "max_projects",
        "max_apis",
        "is_active",
        "created_at"
    )

    list_filter = (
        "plan_type",
        "billing_cycle",
        "is_active",
    )

    search_fields = (
        "plan_type",
    )

    ordering = ("price",)

    list_editable = ("price", "is_active")

    fieldsets = (
        ("Plan Info", {
            "fields": ("plan_type", "price", "billing_cycle")
        }),
        ("Limits", {
            "fields": ("max_workspace", "max_projects", "max_apis")
        }),
        ("Features", {
            "fields": (
                "has_custom_domain",
                "has_analytics",
                "has_priority_support"
            )
        }),
        ("Status", {
            "fields": ("is_active",)
        }),
    )


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "user",
        "plan",
        "status",
        "start_date",
        "end_date",
        "is_auto_renew"
    )

    list_filter = (
        "status",
        "plan",
        "is_auto_renew"
    )

    search_fields = (
        "user__username",
        "user__email",
    )

    ordering = ("-start_date",)

    autocomplete_fields = ["user", "plan"]

    fieldsets = (
        ("User Info", {
            "fields": ("user", "plan")
        }),
        ("Subscription Status", {
            "fields": ("status", "is_auto_renew")
        }),
        ("Dates", {
            "fields": ("start_date", "end_date")
        }),
    )

    readonly_fields = ("start_date",)



@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "user",
        "action",
        "status",
        "status_code",
        "response_time",
        "created_at"
    )

    list_filter = (
        "action",
        "status",
        "method",
        "created_at",
    )

    search_fields = (
        "user__username",
        "user__email",
        "description",
        "path",
    )

    ordering = ("-created_at",)

    readonly_fields = (
        "user",
        "action",
        "status",
        "description",
        "api",
        "project",
        "request_data",
        "response_data",
        "response_time",
        "status_code",
        "ip_address",
        "user_agent",
        "path",
        "method",
        "created_at",
    )

    fieldsets = (
        ("User Info", {
            "fields": ("user",)
        }),

        ("Action Info", {
            "fields": ("action", "status", "description")
        }),

        ("Request Info", {
            "fields": ("method", "path", "request_data")
        }),

        ("Response Info", {
            "fields": ("status_code", "response_time", "response_data")
        }),

        ("Relations", {
            "fields": ("api", "project")
        }),

        ("Security", {
            "fields": ("ip_address", "user_agent")
        }),

        ("Meta", {
            "fields": ("created_at",)
        }),
    )

    list_per_page = 20

    autocomplete_fields = ["user", "api", "project"]

    def status_colored(self, obj):
        color = {
            "SUCCESS": "green",
            "FAILED": "red",
            "INFO": "gray"
        }.get(obj.status, "black")

        return f'<span style="color:{color}; font-weight:bold;">{obj.status}</span>'

    status_colored.allow_tags = True



@admin.register(Coins)
class CoinsAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "total_coins", "locked_coins", "is_active", "created_at")
    search_fields = ("user__email", "user__username")
    list_filter = ("is_active", "created_at")
    readonly_fields = ("created_at", "updated_at")

    ordering = ("-created_at",)