import uuid
from django.db import models


class EmailLog(models.Model):
    CATEGORY_CHOICES = [
        ("register", "Register"),
        ("register_otp", "Register OTP"),
        ("login_otp", "Login OTP"),
        ("forgot_password", "Forgot Password"),
        ("reset_password", "Reset Password"),
        ("verify_email", "Verify Email"),
        ("welcome", "Welcome"),
        ("thank_you", "Thank You"),
        ("create_workspace", "Create Workspace"),
        ("create_project", "Create Project"),
        ("share_workspace", "Share Workspace"),

        ("notification", "Notification"),
        ("security_alert", "Security Alert"),
    ]

    STATUS_CHOICES = [
        ("queued", "Queued"),
        ("sent", "Sent"),
        ("failed", "Failed"),
        ("opened", "Opened"),
        ("clicked", "Clicked"),
    ]

    PRIORITY_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
    ]

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default="register"
    )

    to_email = models.EmailField()
    cc_email = models.TextField(blank=True, null=True)
    bcc_email = models.TextField(blank=True, null=True)

    sender = models.EmailField(
        default="no-reply@example.com"
    )

    subject = models.CharField(max_length=255)
    body = models.TextField()

    metadata = models.JSONField(
        blank=True,
        null=True,
        help_text="OTP, tokens, dynamic values, etc."
    )

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="queued"
    )

    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default="medium"
    )

    error_message = models.TextField(blank=True, null=True)

    sent_at = models.DateTimeField(blank=True, null=True)
    opened_at = models.DateTimeField(blank=True, null=True)
    clicked_at = models.DateTimeField(blank=True, null=True)


    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Email Log"
        verbose_name_plural = "Email Logs"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.to_email} | {self.category} | {self.status}"
