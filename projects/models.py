from django.db import models
from auth_users.models import User
from work_space.models import WorkSpace
from django.conf import settings
# Create your models here.


class Project(models.Model):
    VISIBLE_TYPE = [
        ("Public", "Public"),
        ("Private", "Private")
    ]

    PROJECT_MODE = [
        ("PRODUCTION", "Production"),
        ("UAT", "UAT")
    ]

    IMPORT_TYPE = [
        ("MANUAL", "Manual"),
        ("SWAGGER", "Swagger"),
        ("POSTMAN", "Postman"),
    ]

    project_name = models.CharField(max_length=150)
    description = models.TextField(blank=True, null=True)
    base_url = models.URLField(max_length=500, blank=True, null=True, help_text="Base URL for all APIs in this project")
    uat_url = models.URLField(max_length=500, blank=True, null=True, help_text="UAT URL for all APIs in this project")
    visibility = models.CharField(max_length=10, choices=VISIBLE_TYPE, default="Public")
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="projects")
    work_space = models.ForeignKey(WorkSpace, on_delete=models.CASCADE, related_name="projects")

    project_mode = models.CharField(max_length=10, choices=PROJECT_MODE, default="PRODUCTION")
    import_type = models.CharField(
        max_length=10,
        choices=IMPORT_TYPE,
        default="MANUAL"
    )
    raw_payload = models.JSONField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.project_name