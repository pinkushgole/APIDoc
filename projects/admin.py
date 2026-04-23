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
        "created_at",
    )

    list_filter = (
        "project_mode",
        "visibility",
        "created_at",
    )

    search_fields = (
        "project_name",
        "base_url",
        "uat_url",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)