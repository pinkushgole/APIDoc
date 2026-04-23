from django.core.mail import send_mail
from django.utils.html import strip_tags
from django.template.loader import render_to_string
from django.conf import settings
import os
from django.utils import timezone
from datetime import timedelta
from .models import EmailLog
# from meinstein.app_constants import (
#   SUPPORT_EMAIL
# )

BASE_URL = os.getenv("BASE_URL")


def log_email(category, to_email, subject, body, status="queued", metadata=None, error_message=None):
    email_log = EmailLog.objects.create(
        category=category,
        to_email=to_email,
        subject=subject,
        body=body,
        status=status,
        metadata=metadata,
        error_message=error_message,
    )
    return email_log.id 

def send_register_otp_mail(user, receiver_email, otp):
    try:
        email_id = None
        subject = "Register OTP"

        email_id = log_email(
            category="register_otp",
            to_email=receiver_email,
            subject=subject,
            body="",
            status="queued",
            metadata={"otp": otp},
        )

        html_message = render_to_string(
            "register/register_otp.html",
            {"user": user.first_name.capitalize(), "OTP": otp, "base_url": BASE_URL, "support_email": "APIDEC@GMAIL.COM"},
        )
        plain_message = strip_tags(html_message)

        mail_status = send_mail(
            subject,
            plain_message,
            f"API Doc <{settings.EMAIL_HOST_USER}>",
            [receiver_email],
            html_message=html_message,
        )

        EmailLog.objects.filter(id=email_id).update(
            status="sent" if mail_status > 0 else "failed",
            body=html_message,
        )
        return mail_status > 0
    except Exception as e:
        # Update the log with failure status
        EmailLog.objects.filter(id=email_id).update(status="failed", error_message=str(e))
        print(f"Error sending verification email: {e}")
        return False



def send_login_otp_mail(user, receiver_email, otp):
    try:
        email_id = None
        subject = "Login OTP"

        email_id = log_email(
            category="login_otp",
            to_email=receiver_email,
            subject=subject,
            body="",
            status="queued",
            metadata={"otp": otp},
        )

        html_message = render_to_string(
            "login/login_otp.html",
            {"user": user.first_name.capitalize(), "OTP": otp, "base_url": BASE_URL, "support_email": "APIDEC@GMAIL.COM"},
        )
        plain_message = strip_tags(html_message)

        mail_status = send_mail(
            subject,
            plain_message,
            f"API Doc <{settings.EMAIL_HOST_USER}>",
            [receiver_email],
            html_message=html_message,
        )

        EmailLog.objects.filter(id=email_id).update(
            status="sent" if mail_status > 0 else "failed",
            body=html_message,
        )
        return mail_status > 0
    except Exception as e:
        # Update the log with failure status
        EmailLog.objects.filter(id=email_id).update(status="failed", error_message=str(e))
        print(f"Error sending verification email: {e}")
        return False