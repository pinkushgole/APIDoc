from django.db import models
from django.utils.text import slugify
from projects.models import Project
from work_space.models import WorkSpace
from django.conf import settings

class Module(models.Model):
    module_name = models.CharField(max_length=150)
    description = models.TextField(blank=True, null=True)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="modules", null=True, blank=True)
    work_space = models.ForeignKey(WorkSpace, on_delete=models.CASCADE, related_name="modules", null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.module_name

class Header(models.Model):
    key = models.CharField(max_length=100)
    value = models.CharField(max_length=255)

    is_active = models.BooleanField(default=True)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="headers", null=True, blank=True)
    work_space = models.ForeignKey(WorkSpace, on_delete=models.CASCADE, related_name="headers", null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.key}: {self.value}"

class APIToken(models.Model):
    TOKEN_TYPE = [
        ("Bearer", "Bearer"),
        ("API_KEY", "API Key"),
        ("OAuth", "OAuth"),
        ("PYTHON_TOKEN", "Python Token"),
    ]

    token_type = models.CharField(
        max_length=50,
        choices=TOKEN_TYPE,
        default="Bearer"
    )
    token = models.CharField(max_length=255)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="tokens", null=True, blank=True)
    work_space = models.ForeignKey(WorkSpace, on_delete=models.CASCADE, related_name="tokens", null=True, blank=True)
    
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.token_type} Token"

class API(models.Model):
    HTTP_METHODS = [
        ("GET", "GET"),         # Retrieve resource
        ("POST", "POST"),       # Create resource
        ("PUT", "PUT"),         # Update full resource
        ("PATCH", "PATCH"),     # Partial update
        ("DELETE", "DELETE"),   # Delete resource
        ("HEAD", "HEAD"),       # Headers only
        ("OPTIONS", "OPTIONS"), # Allowed methods info
        ("CONNECT", "CONNECT"), # Proxy tunneling
        ("TRACE", "TRACE"),     # Debugging
    ]

    STATUS_CODE = [
        ("200", "200"),
        ("201", "201"),
        ("204", "204"),
        ("400", "400"),
        ("401", "401"),
        ("403", "403"),
        ("404", "404"),
        ("500", "500"),
        ("502", "502"),
        ("503", "503"),
        ("504", "504"),
    ]

    API_MODE = [
        ("PRODUCTION", "Production"),
        ("UAT", "UAT")
    ]

    TOKEN_TYPE = [
        ("Bearer", "Bearer"),
        ("API_KEY", "API Key"),
        ("OAuth", "OAuth"),
        ("PYTHON_TOKEN", "PYTHON_TOKEN")
    ]

    REQUEST_TYPE = [
        ("JSON", "JSON"),
        ("FORM", "FORM"),
        ("TEXT", "TEXT"),
        ("XML", "XML"),
        ("BINARY", "BINARY"),
    ]

    RESPONSE_TYPE = [
        ("JSON", "JSON"),
        ("FORM", "FORM"),
        ("TEXT", "TEXT"),
        ("XML", "XML"),
        ("BINARY", "BINARY"),
    ]

    api_name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True, blank=True)
    description = models.TextField(blank=True, null=True)
    api_mode = models.CharField(max_length=10, choices=API_MODE, default="PRODUCTION")
    endpoint = models.CharField(max_length=100,)
    method = models.CharField(max_length=10, choices=HTTP_METHODS, default="GET")

    status_code = models.CharField(max_length=10, choices=STATUS_CODE, default="200")
    avg_response_time = models.FloatField(default=0.0, help_text="in milliseconds")
    success_rate = models.FloatField(default=0.0, help_text="percentage of successful requests")
    error_rate = models.FloatField(default=0.0, help_text="percentage of error requests")

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="apis")
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name="apis")
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="apis")
    work_space = models.ForeignKey(WorkSpace, on_delete=models.CASCADE, related_name="apis")

    is_deleted = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_query_parameters = models.BooleanField(default=False)
    is_body = models.BooleanField(default=False)
    
    
    query_parameters = models.JSONField(blank=True, null=True)
    
    body = models.JSONField(blank=True, null=True)

    is_token_required = models.BooleanField(default=False)
    is_header_required = models.BooleanField(default=False)

    headers = models.ManyToManyField(
        Header,
        blank=True,
        related_name="apis"
    )

    tokens = models.ManyToManyField(
        APIToken,
        blank=True,
        related_name="apis"
    )


    request_type = models.CharField(max_length=10, choices=REQUEST_TYPE, default="JSON")
    response_type = models.CharField(max_length=10, choices=RESPONSE_TYPE, default="JSON")

    sucessess_response = models.JSONField(blank=True, null=True)
    error_response = models.JSONField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            original_slug = slugify(self.api_name)
            queryset = self.__class__.objects.all()
            if self.pk:
                queryset = queryset.exclude(pk=self.pk)
            
            slug = original_slug
            counter = 1
            while queryset.filter(slug=slug).exists():
                slug = f"{original_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.api_name} ({self.method})" 

