from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from work_space.models import WorkSpace
from .models import Project
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.paginator import Paginator
from django.db.models import Q
from collections import defaultdict
from django.db.models import Count, Prefetch
from apis.models import Module, API, Header, APIToken
from django.http import HttpResponse
from django.template.loader import get_template
from xhtml2pdf import pisa
from io import BytesIO
from decimal import Decimal
from django.db import transaction
from auth_users.models import Coins

class CreateProject(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data
        user = request.user

        project_name = data.get("project_name")
        work_space_id = data.get("work_space_id")
        description = data.get("description","")
        base_url = data.get("base_url")
        uat_url = data.get("uat_url","")
        visibility = data.get("visibility","Public")
        project_mode = data.get("project_mode","PRODUCTION")

        if not project_name:
            return Response({"error": "Project name is required"}, status=400)

        if not work_space_id:
            return Response({"error": "Workspace ID is required"}, status=400)
        
        if not base_url:
            return Response({"error": "Base URL is required"}, status=400)

        workspace = WorkSpace.objects.filter(id=work_space_id, owner=user).first()
        if not workspace:
            return Response({"error": "Workspace not found"}, status=404)

        project = Project.objects.create(
            project_name=project_name,
            description=description,
            base_url=base_url,
            uat_url=uat_url,
            visibility=visibility,
            project_mode=project_mode,
            user=user,
            work_space=workspace,
        )

        data = {
            "project_id": project.id,
            "project_name": project.project_name,
            "description": project.description,
            "base_url": project.base_url,
            "uat_url": project.uat_url,
            "visibility": project.visibility,
            "project_mode": project.project_mode,
            "user": project.user.id,
            "work_space": project.work_space.id,
        }

        return Response(
            {"message": "Project created successfully", "data": data},
            status=status.HTTP_201_CREATED
        )


class GetProject(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            project = Project.objects.filter(
                id=id,
                user=request.user
            ).first()

            if not project:
                return Response({"error": "Project not found"}, status=404)

            data = {
                "id": project.id,
                "project_name": project.project_name,
                "description": project.description,
                "base_url": project.base_url,
                "uat_url": project.uat_url,
                "visibility": project.visibility,
                "project_mode": project.project_mode,
                "workspace": project.work_space.name,
                "created_at": project.created_at,
            }

            return Response({"success": True, "data": data}, status=200)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=400)



@csrf_exempt
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def updateProject(request):
    try:
        user = request.user
        data = request.data

        project_id = data.get("project_id")
        project_name = data.get("project_name")
        description = data.get("description", "")
        base_url = data.get("base_url")
        uat_url = data.get("uat_url")
        visibility = data.get("visibility")
        project_mode = data.get("project_mode")

        if not project_id:
            return Response(
                {"error": "Project ID is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not project_name:
            return Response(
                {"error": "Enter valid Project Name"},
                status=status.HTTP_400_BAD_REQUEST
            )

        #  Existing project fetch karo
        project = Project.objects.get(id=project_id)

        #  Fields update karo
        project.project_name = project_name or project.project_name
        project.description = description or project.description
        project.base_url = base_url or project.base_url
        project.uat_url = uat_url or project.uat_url
        project.visibility = visibility or project.visibility
        project.project_mode = project_mode or project.project_mode

        project.save()

        data = {
            "id": project.id,
            "project_name": project.project_name,
            "description": project.description,
            "base_url": project.base_url,
            "uat_url": project.uat_url,
            "visibility": project.visibility,
            "project_mode": project.project_mode,
            "workspace": project.work_space.name,
            "created_at": project.created_at,
        }

        return Response(
            {"message": "Project updated successfully", "data": data},
            status=status.HTTP_200_OK
        )

    except Project.DoesNotExist:
        return Response(
            {"error": "Project not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


class DeleteProject(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        project = Project.objects.filter(id=id).first()

        print(project)

        if not project:
            return Response(
                {"error": "Project not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        project.delete()

        return Response(
            {"message": "Project deleted successfully"},
            status=status.HTTP_200_OK
        )

class GetWorkspaceProject(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            workspace = WorkSpace.objects.filter(
                id=id,
                owner=request.user
            ).first()

            if not workspace:
                return Response(
                    {"success": False, "error": "Workspace not found"},
                    status=404
                )

            projects = Project.objects.filter(work_space=workspace)

            if not projects.exists():
                return Response(
                    {"success": False, "error": "No projects found"},
                    status=404
                )

            data = []
            for project in projects:
                data.append({
                    "id": project.id,
                    "project_name": project.project_name,
                    "description": project.description,
                    "base_url": project.base_url,
                    "uat_url": project.uat_url,
                    "visibility": project.visibility,
                    "project_mode": project.project_mode,
                    "workspace": project.work_space.name,
                    "created_at": project.created_at,
                })

            return Response(
                {"success": True, "data": data},
                status=200
            )

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )


# ==========================================
# Template Views for UI
# ==========================================


@login_required
def project_create(request):
    if request.method == "POST":
        project_name = request.POST.get("project_name")
        work_space_id = request.POST.get("work_space_id")
        description = request.POST.get("description", "")
        base_url = request.POST.get("base_url")
        uat_url = request.POST.get("uat_url", "")
        visibility = request.POST.get("visibility", "Public")
        project_mode = request.POST.get("project_mode", "PRODUCTION")

        if not project_name or not work_space_id or not base_url:
            messages.error(request, "Project Name, Workspace, and Base URL are required.")
            return redirect("project_create")

        workspace = WorkSpace.objects.filter(id=work_space_id, owner=request.user).first()
        if not workspace:
            messages.error(request, "Workspace not found.")
            return redirect("project_create")

        with transaction.atomic():  # 🔥 safe block

            Project.objects.create(
                project_name=project_name,
                description=description,
                base_url=base_url,
                uat_url=uat_url,
                visibility=visibility,
                project_mode=project_mode,
                user=request.user,
                work_space=workspace,
            )

            project_count = Project.objects.filter(user=request.user).count()

            if project_count == 1:
                wallet, _ = Coins.objects.get_or_create(user=request.user)

                wallet.total_coins += Decimal("80.00")
                wallet.save()

        messages.success(request, "Project created successfully")
        return redirect("list_project_page")

    workspaces = WorkSpace.objects.filter(owner=request.user).order_by('name')
    return render(request, "add_project.html", {"workspaces": workspaces})


@login_required
def project_list_page(request):
    search_query = request.GET.get("search", "")
    visibility_filter = request.GET.get("visibility", "all")
    page_size = request.GET.get("page_size", 5)

    shared_workspaces = WorkSpace.objects.filter(invite=request.user)

    projects = Project.objects.filter(
        Q(user=request.user) |
        Q(work_space__in=shared_workspaces, visibility__iexact="Public")
    ).distinct()

    if search_query:
        projects = projects.filter(
            Q(project_name__icontains=search_query) |
            Q(description__icontains=search_query)
        )

    if visibility_filter != "all":
        projects = projects.filter(visibility=visibility_filter)

    projects = projects.order_by("-id")
    total_count = projects.count()

    paginator = Paginator(projects, page_size)
    page_number = request.GET.get("page")
    page_obj = paginator.get_page(page_number)

    context = {
        "data": page_obj,
        "page_obj": page_obj,
        "total_count": total_count,
        "page_size": int(page_size),
        "search_query": search_query,
        "visibility_filter": visibility_filter,
    }

    return render(request, "list_project.html", context)

@login_required
def update_project_page(request, id):
    project = get_object_or_404(Project, id=id)

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    if not (project.user == request.user or project.work_space in shared_workspaces):
        messages.error(request, "You don't have access to this project.")
        return redirect("list_project_page")

    is_owner = project.user == request.user

    if request.method == "POST":

        if not is_owner:
            messages.error(request, "You cannot edit this project.")
            return redirect("update_project_page", id=id)

        project_name = request.POST.get("project_name")
        description = request.POST.get("description", "")
        base_url = request.POST.get("base_url")
        uat_url = request.POST.get("uat_url", "")
        visibility = request.POST.get("visibility", "Public")
        project_mode = request.POST.get("project_mode", "PRODUCTION")

        if not project_name or not base_url:
            messages.error(request, "Project Name and Base URL are required.")
            return redirect("update_project_page", id=id)

        project.project_name = project_name
        project.description = description
        project.base_url = base_url
        project.uat_url = uat_url
        project.visibility = visibility
        project.project_mode = project_mode
        project.save()

        messages.success(request, "Project updated successfully.")
        return redirect("list_project_page")

    return render(request, "update_project.html", {
        "project": project,
        "is_owner": is_owner  
    })

@login_required
def delete_project(request, id):
    project = get_object_or_404(Project, id=id)

    if project.user != request.user:
        messages.error(request, "You cannot delete this project.")
        return redirect("list_project_page")

    if request.method == "POST":
        project.delete()
        messages.success(request, "Project deleted successfully.")
        return redirect("list_project_page")

    messages.error(request, "Invalid request.")
    return redirect("list_project_page")


@login_required
def price_list_page(request):
    return render(request, "price_list.html")

@login_required
def workspace_project_view(request):

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    projects = Project.objects.select_related('work_space').filter(
        Q(user=request.user) |
        Q(work_space__in=shared_workspaces, visibility__iexact="Public")
    )

    workspace_map = defaultdict(list)

    for project in projects:
        workspace_map[project.work_space].append(project)

    context = {
        "workspace_data": dict(workspace_map),
        "shared_workspaces": shared_workspaces   
    }

    return render(request, "workspace_project.html", context)

@login_required
def project_doc(request):

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    modules_qs = Module.objects.annotate(
        api_count=Count('apis', distinct=True)
    )

    projects = Project.objects.filter(
        Q(user=request.user) |
        Q(work_space__in=shared_workspaces, visibility__iexact="Public")
    ).select_related('work_space')\
     .prefetch_related(
        Prefetch('modules', queryset=modules_qs)
    )\
     .annotate(
        total_modules=Count('modules', distinct=True),
        total_apis=Count('apis', distinct=True),
    ).distinct()

    context = {
        "projects": projects,
        "shared_workspaces": shared_workspaces  
    }

    return render(request, "project_doc.html", context)


@login_required
def project_documentation(request, project_id):

    # 👇 shared workspaces
    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    # 👇 project fetch (own + shared public)
    project = get_object_or_404(
        Project.objects.select_related('work_space'),
        Q(id=project_id) &
        (
            Q(user=request.user) |
            Q(work_space__in=shared_workspaces, visibility__iexact="Public")
        )
    )

    # ✅ Module queryset with API count
    modules_qs = Module.objects.filter(project=project).annotate(
        api_count=Count('apis', distinct=True)
    )

    # ✅ Prefetch modules with APIs
    modules = modules_qs.prefetch_related(
        Prefetch(
            'apis',
            queryset=API.objects.filter(is_deleted=False)
            .prefetch_related('headers', 'tokens')
        )
    )

    project_headers = Header.objects.filter(project=project, is_active=True)
    project_tokens = APIToken.objects.filter(project=project, is_active=True)

    context = {
        "project": project,
        "modules": modules,
        "project_headers": project_headers,
        "project_tokens": project_tokens,
        "is_shared": project.work_space in shared_workspaces   # 👈 badge ke liye
    }

    return render(request, "project_document.html", context)



@login_required
def project_doc_pdf(request, project_id):

    project = get_object_or_404(Project, id=project_id, user=request.user)

    modules = Module.objects.filter(project=project).prefetch_related(
        Prefetch(
            'apis',
            queryset=API.objects.filter(is_deleted=False)
            .prefetch_related('headers', 'tokens')
        )
    )

    project_headers = Header.objects.filter(project=project, is_active=True)
    project_tokens = APIToken.objects.filter(project=project, is_active=True)

    template = get_template("project_document_pdf.html")

    html = template.render({
        "project": project,
        "modules": modules,
        "project_headers": project_headers,
        "project_tokens": project_tokens
    })

    result = BytesIO()
    pdf = pisa.pisaDocument(BytesIO(html.encode("UTF-8")), result)

    if not pdf.err:
        return HttpResponse(result.getvalue(), content_type='application/pdf')

    return HttpResponse("Error generating PDF", status=400)