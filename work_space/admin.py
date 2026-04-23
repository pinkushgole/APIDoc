from django.contrib import admin
from .models import WorkSpace, ContactUs, WorkspaceShare


@admin.register(WorkSpace)
class WorkSpaceAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "owner", "visibility", "created_at", "updated_at")
    list_filter = ("visibility", "created_at")
    search_fields = ("name", "owner__email")
    filter_horizontal = ("invite",)


from django.contrib import admin
from .models import ContactUs

@admin.register(ContactUs)
class ContactUsAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "name",
        "email",
        "subject",
        "is_resolved",
        "created_at"
    )

    list_filter = (
        "is_resolved",
        "created_at"
    )

    search_fields = (
        "name",
        "email",
        "subject"
    )

    ordering = ("-created_at",)

    readonly_fields = ("created_at",)

    list_editable = ("is_resolved",)

    fieldsets = (
        ("User Info", {
            "fields": ("user", "name", "email")
        }),
        ("Message Details", {
            "fields": ("subject", "message")
        }),
        ("Status", {
            "fields": ("is_resolved",)
        }),
        ("Meta", {
            "fields": ("created_at",)
        }),
    )

@admin.action(description="Mark as Accepted")
def accept_requests(modeladmin, request, queryset):
    for obj in queryset:
        if obj.status != "accepted":
            obj.workspace.invite.add(obj.to_user)
            obj.status = "accepted"
            obj.save()

@admin.action(description="Mark as Rejected")
def reject_requests(modeladmin, request, queryset):
    queryset.update(status="rejected")
    
@admin.register(WorkspaceShare)
class WorkspaceShareAdmin(admin.ModelAdmin):
    list_display = ("id", "workspace", "from_user", "to_user", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("workspace__name", "from_user__email", "to_user__email")

    actions = [accept_requests, reject_requests]