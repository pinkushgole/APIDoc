from django.db import models
from django.conf import settings


class WorkSpace(models.Model):
    VISIBLE_TYPE = [
        ("Public", "Public"),
        ("Private", "Private")
    ]
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True, null=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='owned_workspaces')
    invite = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name='invited_workspaces')
    visibility = models.CharField(max_length=10, choices=VISIBLE_TYPE, default="Public")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ('owner', 'name')

    def __str__(self):
        return self.name



class WorkspaceShare(models.Model):
    workspace = models.ForeignKey(WorkSpace, on_delete=models.CASCADE)
    from_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_requests")
    to_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="received_requests")
    
    status = models.CharField(max_length=20, choices=[
        ("pending", "Pending"),
        ("accepted", "Accepted"),
        ("rejected", "Rejected"),
    ], default="pending")

    created_at = models.DateTimeField(auto_now_add=True)

class ContactUs(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.subject}"
