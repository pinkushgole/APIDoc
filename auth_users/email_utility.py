from django.conf import settings
from django.core.mail import EmailMessage


def register_mail(email, otp):
    email_get = email
    subject = 'Register OTP'
    body = f'Your otp is : {otp}'
    from_email = settings.FROM_EMAIL 
    to_email = [email_get]  # Replace with recipient's email

    email = EmailMessage(
        subject=subject,
        body=body,
        from_email=from_email,
        to=to_email
    )

    try:
        email.send(fail_silently=False)
        return True
    except Exception as e:
        print("Email send error : ", e)
        return False
       

def login_mail(email, otp):
    email_get = email
    subject = 'Login OTP'
    body = f'Your Login otp is : {otp}'
    from_email = 'javaprogrammer0407@gmail.com'  # Sender email
    to_email = [email_get]  # Replace with recipient's email

    email = EmailMessage(
        subject=subject,
        body=body,
        from_email=from_email,
        to=to_email
    )

    try:
        email.send(fail_silently=False)
        return True
    except Exception as e:
        print("Email send error : ", e)
        return False