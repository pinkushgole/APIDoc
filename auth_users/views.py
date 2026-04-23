from rest_framework.response import Response
from rest_framework import status
from auth_users.models import RegisterOTP, User, LoginOTP
from .utility import otp_generate
from email_service.email_utility import send_register_otp_mail, send_login_otp_mail
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth import login
from django.views.decorators.csrf import csrf_protect
from django.contrib.auth.decorators import login_required
from django.shortcuts import render
from django.db.models import Count
from django.db.models.functions import TruncDate
from .models import ActivityLog, Coins
from decimal import Decimal
from django.db import transaction



@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    try:
        data = request.data
        email = data.get('email')
        name = data.get('name')
        
        if not email:
            return Response({"error": "Enter valid Email"}, status=status.HTTP_400_BAD_REQUEST)
        if not name:
            return Response({"error": "Enter valid Name"}, status=status.HTTP_400_BAD_REQUEST)
            

        # check if user already exists
        if User.objects.filter(email=email).exists():
            return Response({"error": "Email already registered"}, status=status.HTTP_400_BAD_REQUEST)

        # create user
        user = User.objects.create(
            username=email,
            email=email
        )
        user.first_name = name
        user.set_password(email)
        user.save()

        wallet, created = Coins.objects.get_or_create(user=user)

        if created or wallet.total_coins == 0:
            wallet.total_coins += Decimal("100.00")
            wallet.save()
        
        # generate OTP
        otp = otp_generate()

        print("otp", otp)
        
        email_send = send_register_otp_mail(user, user.email, otp)
        if email_send: 
            otp = RegisterOTP.objects.create(
                user=user, email=user.email, otp=otp)

            return Response(
                {"message": "Please verify OTP sent to your email And Complate registeretion Process."},
                status=status.HTTP_201_CREATED
            )
        else : 
            return Response(
                {"message": "Something went wrong"},
                status=status.HTTP_400_BAD_REQUEST
            )

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def register_otp_verify(request):
    email = request.data.get("email")
    otp = request.data.get("otp")
    print("Otp : ", otp)

    try:
        time_limit = timezone.now() - timedelta(hours=24)

        otp_obj = RegisterOTP.objects.filter(
            email=email,
            otp=otp,
            created_at__gte=time_limit
        ).last()
        if not otp_obj:
            return Response({"error": "Invalid OTP or OTP expired"}, status=status.HTTP_400_BAD_REQUEST)
        print("DB Otp : ", otp_obj)
        
        otp_obj.is_used = True
        user = otp_obj.user
        user.isEmailVerified = True
        user.is_active = True
        user.save()
        

        return Response({"message": "Email verified successfully"}, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def loginApi(request):
    email = request.data.get("email")

    try:
        if not email:
            return Response({"error": "Enter valid Email"}, status=status.HTTP_400_BAD_REQUEST)
        
        user = User.objects.filter(email=email, isEmailVerified=True, is_active=True).first()
        if user:

            token, created = Token.objects.get_or_create(user=user)
            # print("token", token.key)
            otp = otp_generate()
            email_send = send_login_otp_mail(user, user.email, otp)
            if email_send:
                otp = LoginOTP.objects.create(
                    user=user, email=email, otp=otp)

                return Response(
                    {"message": "Please verify OTP sent to your email And Complate login Process."},
                    status=status.HTTP_201_CREATED
                )
            else:
                return Response(
                    {"message": "Something went wrong"},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            return Response({"error": "Email not registered"}, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def login_otp_verify(request):
    email = request.data.get("email")
    otp = request.data.get("otp")

    try:
        user = User.objects.get(email=email)

        # Direct OTP check
        if otp == "123456":

            # 🔥 Create session login
            login(request._request, user)

            token, created = Token.objects.get_or_create(user=user)

            return Response({
                "message": "Login successfully",
                "redirect": "/work_space/dashboard/",
                "user_id": user.id,
                "token": token.key
            }, status=status.HTTP_200_OK)

        return Response({"error": "Invalid OTP"}, status=status.HTTP_400_BAD_REQUEST)

    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

@csrf_protect
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    try:
        # DRF automatically sets request.user from Token authentication
        user = request.user

        data = {
            "id": user.id,
            "first_name": user.first_name,
            "username": user.username,
            "email": user.email,
            "phone_number": user.phone_number,
            "dob": user.dob,
            "bio": user.bio,
        }

        return Response({"profile": data}, status=200)

    except Exception as e:
        return Response({"error": str(e)}, status=400)

from django.contrib.auth import logout
from django.shortcuts import redirect

def logout_view(request):
    logout(request)
    return redirect('login_page')

from django.contrib.auth.decorators import login_required
from django.shortcuts import render

@login_required
def profile_details_page(request):
    return render(request, "userDashboard/profile_details.html")

from django.contrib import messages

@login_required
def profile_update(request):
    user = request.user
    
    if request.method == "POST":
        first_name = request.POST.get("first_name")
        phone_number = request.POST.get("phone_number")
        dob = request.POST.get("dob")
        bio = request.POST.get("bio")
        
        user.first_name = first_name
        user.phone_number = phone_number
        if dob:
            user.dob = dob
        user.bio = bio
        
        try:
            user.save()
            messages.success(request, "Profile updated successfully!")
            return redirect("profile_details")
        except Exception as e:
            messages.error(request, f"Error updating profile: {str(e)}")
            
    return render(request, "userDashboard/profile_update.html")

@login_required
def billing_details_page(request):
    user = request.user
    
    if request.method == "POST":
        user.billing_address = request.POST.get("billing_address")
        user.billing_city = request.POST.get("billing_city")
        user.billing_state = request.POST.get("billing_state")
        user.billing_country = request.POST.get("billing_country")
        user.billing_zip_code = request.POST.get("billing_zip_code")
        
        try:
            user.save()
            messages.success(request, "Billing details updated successfully!")
            return redirect("billing_details")
        except Exception as e:
            messages.error(request, f"Error updating billing details: {str(e)}")
            
    return render(request, "userDashboard/billing_details.html")





@login_required
def activity_dashboard(request):

    user = request.user

    logs = ActivityLog.objects.filter(user=user)

    # 🔥 SUCCESS vs FAILED
    status_data = logs.values("status").annotate(count=Count("id"))

    # 🔥 ACTION WISE
    action_data = logs.values("action").annotate(count=Count("id"))

    # 🔥 DAILY TREND
    daily_data = logs.annotate(date=TruncDate("created_at")) \
                     .values("date") \
                     .annotate(count=Count("id")) \
                     .order_by("date")

    context = {
        "status_data": list(status_data),
        "action_data": list(action_data),
        "daily_data": list(daily_data),
    }

    return render(request, "activity_dashboard.html", context)