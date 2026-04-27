from django.contrib import admin
from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):

    list_display = (
        "project_name",
        "work_space",
        "user",
        "project_mode",
        "visibility",
        "import_type",
        "short_payload",
        "created_at",
    )

    list_filter = (
        "project_mode",
        "visibility",
        "import_type",
        "created_at",
    )

    search_fields = (
        "project_name",
        "base_url",
        "uat_url",
        "user__email",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
        "formatted_payload",
    )

    ordering = ("-created_at",)

    fieldsets = (
        ("Basic Info", {
            "fields": (
                "project_name",
                "description",
                "user",
                "work_space",
            )
        }),
        ("Environment", {
            "fields": (
                "project_mode",
                "base_url",
                "uat_url",
            )
        }),
        ("Access Control", {
            "fields": (
                "visibility",
            )
        }),
        ("Import Info", {
            "fields": (
                "import_type",
                "raw_payload",
                "formatted_payload",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )

    def formatted_payload(self, obj):
        import json
        if obj.raw_payload:
            return json.dumps(obj.raw_payload, indent=2)
        return "No Payload"
    formatted_payload.short_description = "Formatted Payload"

    def short_payload(self, obj):
        if obj.raw_payload:
            return str(obj.raw_payload)[:50]
        return "-"
    short_payload.short_description = "Payload Preview"