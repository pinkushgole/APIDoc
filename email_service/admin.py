from django.contrib import admin
from .models import EmailLog


@admin.register(EmailLog)
class EmailLogAdmin(admin.ModelAdmin):
    list_display = (
        "to_email",
        "category",
        "status",
        "priority",
        "subject",
        "created_at",
        "sent_at",
    )

    list_filter = (
        "category",
        "status",
        "priority",
        "created_at",
    )

    search_fields = (
        "to_email",
        "subject",
        "body",
        "error_message",
    )

    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
        "sent_at",
        "opened_at",
        "clicked_at",
    )

    ordering = ("-created_at",)

    fieldsets = (
        ("Email Info", {
            "fields": (
                "category",
                "priority",
                "status",
                "sender",
                "to_email",
                "cc_email",
                "bcc_email",
            )
        }),
        ("Content", {
            "fields": (
                "subject",
                "body",
            )
        }),
        ("Metadata & Errors", {
            "fields": (
                "metadata",
                "error_message",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
                "sent_at",
                "opened_at",
                "clicked_at",
            )
        }),
    )
