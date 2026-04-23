from django.contrib import admin
from django.urls import path
from .views import register_user, register_otp_verify, loginApi, login_otp_verify, get_profile, logout_view, profile_details_page, profile_update, billing_details_page

from django.views.generic import TemplateView

urlpatterns = [
    path('register/', register_user, name="register_user"),
    path('register/page/', TemplateView.as_view(template_name='register.html'), name="register_page"),
    path('register-otp-verify/', register_otp_verify, name="register_otp_verify"),
    path('login/', loginApi, name="login"),
    path('login/page/', TemplateView.as_view(template_name='login.html'), name="login_page"),
    path('login-otp-verify/', login_otp_verify, name="login_otp_verify"),
    path('user-profile/', get_profile, name="user_profile"),
    path('profile/details/', profile_details_page, name="profile_details"),
    path('profile/update/', profile_update, name="profile_update"),
    path('billing/details/', billing_details_page, name="billing_details"),
    path('logout/', logout_view, name="logout"),
]
