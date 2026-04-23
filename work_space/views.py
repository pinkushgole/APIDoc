from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from rest_framework.permissions import IsAuthenticated
from .models import WorkSpace
from django.shortcuts import get_object_or_404
from django.contrib.auth.decorators import login_required
from django.shortcuts import render
from django.shortcuts import render
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
User = get_user_model()
from rest_framework.pagination import PageNumberPagination
from django.core.paginator import Paginator
from django.db.models import Q
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import WorkSpace, WorkspaceShare
from projects.models import Project
from apis.models import API
from django.db.models.functions import ExtractHour
from django.db.models import Count
from decimal import Decimal
from django.db import transaction
from auth_users.models import Coins


@login_required
def workspace_create(request):

    if request.method == "POST":

        name = request.POST.get("name")
        visibility = request.POST.get("visibility")
        description = request.POST.get("description")

        if not name:
            messages.error(request, "Enter valid Workspace Name")
            return redirect("workspace_create")

        if WorkSpace.objects.filter(owner=request.user, name=name).exists():
            messages.error(request, "Workspace name must be unique")
            return redirect("workspace_create")

        with transaction.atomic(): 

            workspace = WorkSpace.objects.create(
                owner=request.user,
                name=name,
                visibility=visibility,
                description=description
            )

            workspace_count = WorkSpace.objects.filter(owner=request.user).count()

            if workspace_count == 1:
                wallet, _ = Coins.objects.get_or_create(user=request.user)

                wallet.total_coins += Decimal("100.00")
                wallet.save()

        messages.success(request, "Workspace created successfully")

        return redirect("list_workspace_page")

    return render(request, "add_workspace.html")

@login_required
def update_workspace(request, id):
    workspace = get_object_or_404(WorkSpace, id=id)

    if workspace.owner != request.user:
        messages.error(request, "You cannot edit this workspace.")
        return redirect("list_workspace_page")

    if request.method == "POST":
        name = request.POST.get("name")
        visibility = request.POST.get("visibility")
        description = request.POST.get("description")

        if not name:
            messages.error(request, "Enter valid Workspace Name")
            return redirect("update_workspace", id=id)

        if WorkSpace.objects.filter(owner=request.user, name=name).exclude(id=id).exists():
            messages.error(request, "Workspace name must be unique")
            return redirect("update_workspace", id=id)

        workspace.name = name
        workspace.visibility = visibility
        workspace.description = description
        workspace.save()

        messages.success(request, "Workspace updated successfully")
        return redirect("list_workspace_page")

    return render(request, "updated_workspace.html", {
        "workspace": workspace
    })

class GetWorkSpace(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            user = request.user
            data = request.data
            work_space_id = id
            
            print("id :", work_space_id)

            if not work_space_id:
                return Response({"error": "Enter valid Workspace ID"}, status=status.HTTP_400_BAD_REQUEST)

            wsd = WorkSpace.objects.filter(owner=user, id=work_space_id).first()
            if wsd:
                data = {
                    "work_space_id": wsd.id,
                    "work_space_name": wsd.name,
                    "description": wsd.description,
                    "visibility": wsd.visibility,
                    "owner_name": wsd.owner.first_name
                }
                return Response({"message": "Workspace Get successfully", "data": data},status=200)
            else:
                return Response(
                    {"error": "Not workSpace avaible"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            

        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


from django.db.models import Q

@login_required
def workspace_list_page(request):
    search_query = request.GET.get("search", "")
    visibility_filter = request.GET.get("visibility", "all")
    page_size = int(request.GET.get("page_size", 5))

    print(request.user.email)

    workspaces = WorkSpace.objects.filter(
        Q(owner=request.user) |Q(invite__in=[request.user])
    ).distinct()

    if search_query:
        workspaces = workspaces.filter(
            Q(name__icontains=search_query) |
            Q(description__icontains=search_query)
        )

    if visibility_filter != "all":
        workspaces = workspaces.filter(visibility=visibility_filter)

    workspaces = workspaces.order_by("-id")

    total_count = workspaces.count()

    paginator = Paginator(workspaces, page_size)
    page_number = request.GET.get("page")
    page_obj = paginator.get_page(page_number)

    context = {
        "data": page_obj,
        "page_obj": page_obj,
        "total_count": total_count,
        "page_size": page_size,
        "search_query": search_query,
        "visibility_filter": visibility_filter,
    }
    print(workspaces)

    return render(request, "list_workspace.html", context)




@login_required
def public_workspace_list_page(request):
    return render(request, "public_workspace_list.html")


@login_required
def private_workspace_list_page(request):

    return render(request, "private_worksapce_list.html")


@login_required
def dashboard_view(request):
  

    #  = WorkSpace.objects.filter(owner=request.user)
    workspaces_count = WorkSpace.objects.filter(
        Q(owner=request.user) |Q(invite__in=[request.user])
    ).count()
    projects_count = Project.objects.filter(user=request.user).count()
    apis_count = API.objects.filter(project__user=request.user).count()
    
    workspaces = WorkSpace.objects.filter(owner=request.user).prefetch_related('projects')[:5]
    chart_labels = [ws.name for ws in workspaces]
    chart_data = [ws.projects.count() for ws in workspaces]

    # Calculate Most Active Time (Created at hour)
    activity_data = [0] * 24
    
    api_hourly = API.objects.filter(project__user=request.user).annotate(hour=ExtractHour('created_at')).values('hour').annotate(count=Count('id'))
    for entry in api_hourly:
        if entry['hour'] is not None:
            activity_data[entry['hour']] += entry['count']

    project_hourly = Project.objects.filter(user=request.user).annotate(hour=ExtractHour('created_at')).values('hour').annotate(count=Count('id'))
    for entry in project_hourly:
        if entry['hour'] is not None:
            activity_data[entry['hour']] += entry['count']

    active_time_labels = [f"{i}:00" for i in range(24)]

    context = {
        'workspaces_count': workspaces_count,
        'projects_count': projects_count,
        'apis_count': apis_count,
        'chart_labels': chart_labels,
        'chart_data': chart_data,
        'active_time_labels': active_time_labels,
        'active_time_data': activity_data
    }
    return render(request, 'userDashboard/UserDashboard.html', context)


class UpdateWorkSpace(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, id):
        try:
            user = request.user

            workspace = get_object_or_404(
                WorkSpace,
                id=id,
                owner=user
            )

            name = request.data.get("name")
            description = request.data.get("description")
            visibility = request.data.get("visibility")

            # validation
            if name is not None and not name.strip():
                return Response(
                    {"error": "Workspace name cannot be empty"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # update only if value provided
            if name is not None:
                workspace.name = name

            if description is not None:
                workspace.description = description

            if visibility is not None:
                workspace.visibility = visibility

            workspace.save()

            return Response(
                {"message": "Workspace updated successfully"},
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
@login_required
def delete_workspace(request, id):

    workspace = get_object_or_404(WorkSpace, id=id)

    if workspace.owner != request.user:
        messages.error(request, "You cannot delete this workspace.")
        return redirect("list_workspace_page")

    if request.method == "POST":
        workspace.delete()
        messages.success(request, "Workspace deleted successfully")
        return redirect("list_workspace_page")

    messages.error(request, "Invalid request")
    return redirect("list_workspace_page")

@login_required
def contact_us_page(request):
    from .models import ContactUs
    if request.method == "POST":
        name = request.POST.get("name")
        email = request.POST.get("email")
        subject = request.POST.get("subject")
        message = request.POST.get("message")

        if not name or not email or not subject or not message:
            messages.error(request, "All fields are required.")
            return redirect("contact_us_page")

        ContactUs.objects.create(
            user=request.user,
            name=name,
            email=email,
            subject=subject,
            message=message
        )
        messages.success(request, "Your message has been sent to the admin successfully!")
        return redirect("contact_us_page")

    return render(request, "contact_us.html")

def about_page(request):
    return render(request, "about.html")


# ============================ workspace sharing ======================================
def send_workspace_email(request, id):
    workspace = WorkSpace.objects.get(id=id)

    if workspace.visibility == "Private":
        messages.error(request, "This workspace is private. You cannot share it.")
        return redirect("list_workspace_page")   # change to your dashboard url name
    
    if workspace.owner != request.user:
        messages.error(request, "You cannot share this workspace. Only owner can share it.")
        return redirect("list_workspace_page")
    

    if request.method == "POST":
        email = request.POST.get("email")

        user = User.objects.filter(email__iexact=email).first()

        if not user:
            messages.error(request, "Email not register")
            return redirect(request.path)

        if user in workspace.invite.all():
            messages.warning(request, "User already added")
            return redirect(request.path)

        already = WorkspaceShare.objects.filter(
            workspace=workspace,
            to_user=user,
            status="pending"
        ).exists()

        if already:
            messages.warning(request, "Request already sent")
            return redirect(request.path)

        WorkspaceShare.objects.create(
            workspace=workspace,
            from_user=request.user,
            to_user=user
        )

        messages.success(request, "Request sent successfully")
        return redirect("list_workspace_page")

    return render(request, "workspace_sharing.html", {
        "workspace": workspace
    })


def workspace_requests(request):
    requests = WorkspaceShare.objects.filter(to_user=request.user).order_by("-id")

    return render(request, "workspace_request.html", {
        "requests": requests
    })

def accept_request(request, id):
    req = get_object_or_404(WorkspaceShare, id=id)

    workspace = req.workspace
    user = req.to_user

    if user in workspace.invite.all():
        messages.warning(request, "User already has access")
    else:
        workspace.invite.add(user)

    req.status = "accepted"
    req.save()

    messages.success(request, "Workspace access granted")
    return redirect("workspace_requests")

def reject_request(request, id):
    req = get_object_or_404(WorkspaceShare, id=id)

    req.status = "rejected"
    req.save()

    messages.error(request, "Request reject ho gaya")

    return redirect("workspace_requests")