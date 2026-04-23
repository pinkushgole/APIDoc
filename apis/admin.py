from django.contrib import admin
from .models import Module, Header, APIToken, API
# Register your models here.
@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "module_name",
        "project",
        "work_space",
        "created_at",
        "updated_at",
    )
    search_fields = ("module_name",)
    list_filter = ("project", "work_space")
    ordering = ("-created_at",)


@admin.register(Header)
class HeaderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "key",
        "value",
        "project",
        "work_space",
        "is_active",
        "created_at",
    )
    search_fields = ("key", "value")
    list_filter = ("is_active",)

@admin.register(APIToken)
class APITokenAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "token_type",
        "project",
        "work_space",
        "is_active",
        "created_at",
    )
    list_filter = ("token_type", "is_active")


@admin.register(API)
class APIAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "api_name",
        "method",
        "api_mode",
        "status_code",
        "is_active",
        "is_deleted",
        "created_at",
    )

    list_filter = (
        "method",
        "api_mode",
        "status_code",
        "is_active",
        "is_deleted",
        "request_type",
        "response_type",
    )

    search_fields = (
        "api_name",
        "endpoint",
        "module__module_name",
        "project__project_name",
    )

    prepopulated_fields = {"slug": ("api_name",)}

    ordering = ("-created_at",)

    readonly_fields = (
        "avg_response_time",
        "success_rate",
        "error_rate",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Basic Info", {
            "fields": (
                "api_name",
                "slug",
                "description",
                "endpoint",
                "method",
                "api_mode",
            )
        }),
        ("Relations", {
            "fields": (
                "user",
                "project",
                "module",
                "work_space",
            )
        }),
        ("Request Config", {
            "fields": (
                "request_type",
                "query_parameters",
                "body",
                "is_query_parameters",
                "is_body",
            )
        }),
        ("Response Config", {
            "fields": (
                "response_type",
                "sucessess_response",
                "error_response",
                "status_code",
            )
        }),
        ("Token & Status", {
            "fields": (
                "is_token_required",
                "is_active",
                "is_deleted",
            )
        }),
        ("Metrics (Read Only)", {
            "fields": (
                "avg_response_time",
                "success_rate",
                "error_rate",
                "created_at",
                "updated_at",
            )
        }),
    )