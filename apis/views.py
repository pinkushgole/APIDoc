from rest_framework.response import Response
from rest_framework import status
from .models import Module
from projects.models import Project
from work_space.models import WorkSpace
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
import requests
import time
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import API
import json
from django.http import HttpResponse
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.pagesizes import A4
from django.db.models import Q
from decimal import Decimal
from django.db import transaction
from auth_users.models import Coins
import json

class CreateModule(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            data = request.data

            module = Module.objects.create(
                module_name=data.get("module_name"),
                description=data.get("description"),
                project_id=data.get("project_id"),
                work_space_id=data.get("work_space_id")
            )

            return Response({
                "success": True,
                "message": "Module created successfully",
                "data": {
                    "id": module.id,
                    "module_name": module.module_name,
                    "description": module.description,
                    "project": module.project.id,
                    "workspace": module.work_space.id,
                    "created_at": module.created_at
                }
            }, status=201)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class UpdateModule(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, id):
        try:
            module = Module.objects.filter(id=id).first()
            if not module:
                return Response({"error": "Module not found"}, status=404)

            module.module_name = request.data.get("module_name", module.module_name)
            module.description = request.data.get("description", module.description)
            module.save()

            return Response({
                "success": True,
                "message": "Module updated successfully"
            }, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class DeleteModule(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            module = Module.objects.filter(id=id).first()
            if not module:
                return Response({"error": "Module not found"}, status=404)

            module.delete()

            return Response({
                "success": True,
                "message": "Module deleted successfully"
            }, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )


class GetModule(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            modules = Module.objects.filter(
                project_id=id,
                project__user=request.user
            )

            data = [
                {
                    "id": m.id,
                    "module_name": m.module_name,
                }
                for m in modules
            ]

            return Response({"success": True, "data": data}, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class GetProjectModules(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id):
        try:
            modules = Module.objects.filter(project_id=project_id)

            if not modules.exists():
                return Response(
                    {"error": "No modules found for this project"},
                    status=404
                )

            data = []
            for module in modules:
                data.append({
                    "id": module.id,
                    "module_name": module.module_name,
                    "description": module.description,
                    "workspace": module.work_space.name,
                    "created_at": module.created_at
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

class CreateHeader(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            data = request.data

            header = Header.objects.create(
                key=data.get("key"),
                value=data.get("value"),
                project_id=data.get("project_id"),
                work_space_id=data.get("work_space_id"),
                is_active=data.get("is_active", True)
            )

            return Response({
                "success": True,
                "message": "Header created successfully",
                "data": {
                    "id": header.id,
                    "key": header.key,
                    "value": header.value,
                    "project": header.project.project_name,
                    "workspace": header.work_space.name,
                    "is_active": header.is_active,
                    "created_at": header.created_at
                }
            }, status=201)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class UpdateHeader(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, id):
        try:
            header = Header.objects.filter(id=id).first()
            if not header:
                return Response({"error": "Header not found"}, status=404)

            header.key = request.data.get("key", header.key)
            header.value = request.data.get("value", header.value)
            header.is_active = request.data.get("is_active", header.is_active)
            header.save()

            return Response({
                "success": True,
                "message": "Header updated successfully"
            }, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class DeleteHeader(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            header = Header.objects.filter(id=id).first()
            if not header:
                return Response({"error": "Header not found"}, status=404)
            header.delete()
            return Response({
                "success": True,
                "message": "Header deleted successfully"
            }, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class GetHeader(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            header = Header.objects.filter(id=id).first()
            if not header:
                return Response({"error": "Header not found"}, status=404)

            data = {
                "id": header.id,
                "key": header.key,
                "value": header.value,
                "project": header.project.project_name,
                "workspace": header.work_space.name,
                "is_active": header.is_active,
                "created_at": header.created_at
            }

            return Response({"success": True, "data": data}, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class GetProjectHeaders(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id):
        try:
            headers = Header.objects.filter(project_id=project_id)

            if not headers.exists():
                return Response(
                    {"error": "No headers found for this project"},
                    status=404
                )

            data = []
            for header in headers:
                data.append({
                    "id": header.id,
                    "key": header.key,
                    "value": header.value,
                    "is_active": header.is_active,
                    "workspace": header.work_space.name,
                    "created_at": header.created_at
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


class CreateAPIToken(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            data = request.data

            token = APIToken.objects.create(
                token_type=data.get("token_type"),
                token=data.get("token"),
                project_id=data.get("project_id"),
                work_space_id=data.get("work_space_id"),
                is_active=data.get("is_active", True)
            )

            return Response({
                "success": True,
                "message": "Token created successfully",
                "data": {
                    "id": token.id,
                    "token_type": token.token_type,
                    "project": token.project.id,
                    "workspace": token.work_space.id,
                    "is_active": token.is_active,
                    "created_at": token.created_at
                }
            }, status=201)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class UpdateAPIToken(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, id):
        try:
            token = APIToken.objects.filter(id=id).first()
            if not token:
                return Response({"error": "Token not found"}, status=404)

            token.token_type = request.data.get("token_type", token.token_type)
            token.token = request.data.get("token", token.token)
            token.is_active = request.data.get("is_active", token.is_active)
            token.save()

            return Response({
                "success": True,
                "message": "Token updated successfully"
            }, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class DeleteAPIToken(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, id):
        try:
            token = APIToken.objects.filter(id=id).first()
            if not token:
                return Response({"error": "Token not found"}, status=404)

            token.delete()

            return Response({
                "success": True,
                "message": "Token deleted successfully"
            }, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class GetAPIToken(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        try:
            token = APIToken.objects.filter(id=id).first()
            if not token:
                return Response({"error": "Token not found"}, status=404)

            data = {
                "id": token.id,
                "token_type": token.token_type,
                "token": token.token,
                "project": token.project.project_name,
                "workspace": token.work_space.name,
                "is_active": token.is_active,
                "created_at": token.created_at
            }

            return Response({"success": True, "data": data}, status=200)

        except Exception as e:
            return Response(
                {"success": False, "error": str(e)},
                status=400
            )

class GetProjectTokens(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, project_id):
        try:
            tokens = APIToken.objects.filter(project_id=project_id)

            if not tokens.exists():
                return Response(
                    {"error": "No tokens found for this project"},
                    status=404
                )

            data = []
            for token in tokens:
                data.append({
                    "id": token.id,
                    "token_type": token.token_type,
                    "is_active": token.is_active,
                    "workspace": token.work_space.name,
                    "created_at": token.created_at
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

class GetProjectHeaderToken(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, id):
        headers = Header.objects.filter(
            project_id=id,
            project__user=request.user
        )

        tokens = APIToken.objects.filter(
            project_id=id,
            project__user=request.user
        )

        return Response({
            "success": True,
            "headers": [{"id": h.id, "key": h.key} for h in headers],
            "tokens": [{"id": t.id, "token_type": t.token_type} for t in tokens],
        })

# ==========================================
# Template Views for UI
# ==========================================
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import API, Module, Header, APIToken
from projects.models import Project
from projects.models import Project

@login_required
def api_list_page(request, project_id):
    project = get_object_or_404(Project, id=project_id, user=request.user)
    search_query = request.GET.get('search', '')
    
    apis = API.objects.filter(project=project, user=request.user, is_deleted=False)
    if search_query:
        apis = apis.filter(api_name__icontains=search_query)
        
    apis = apis.order_by('-created_at')
    
    context = {
        'project': project,
        'apis': apis,
        'search_query': search_query,
    }
    return render(request, 'list_api.html', context)

@login_required
def api_create_page(request, project_id):
    project = get_object_or_404(Project, id=project_id, user=request.user)
    modules = Module.objects.filter(project=project)
    
    if request.method == 'POST':
        api_name = request.POST.get('api_name')
        module_id = request.POST.get('module_id')
        method = request.POST.get('method')
        endpoint = request.POST.get('endpoint')
        description = request.POST.get('description', '')
        
        if not api_name or not module_id or not endpoint:
            messages.error(request, 'API Name, Module, and Endpoint are required.')
            return redirect('api_create_page', project_id=project.id)
            
        module = get_object_or_404(Module, id=module_id, project=project)
        
        API.objects.create(
            api_name=api_name,
            module=module,
            project=project,
            work_space=project.work_space,
            user=request.user,
            method=method,
            endpoint=endpoint,
            description=description,
        )
        
        messages.success(request, 'API created successfully.')
        return redirect('api_list_page', project_id=project.id)
        
    context = {
        'project': project,
        'modules': modules
    }
    return render(request, 'add_api.html', context)


from django.db.models import Q

@login_required
def api_sandbox_page(request, api_id):

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    api = get_object_or_404(
        API.objects.select_related('project', 'work_space'),
        Q(id=api_id, is_deleted=False) &
        (
            Q(user=request.user) |
            Q(work_space__in=shared_workspaces,
              project__visibility__iexact="Public")
        )
    )

    base_url = api.project.base_url or ""
    full_url = f"{base_url}{api.endpoint}"

    context = {
        "api": api,
        "api_body_json": json.dumps(api.body or {}, indent=2),
        "success_json": json.dumps(api.sucessess_response or {}, indent=2),
        "error_json": json.dumps(api.error_response or {}, indent=2),
        "full_url": full_url,
        "is_shared": api.work_space in shared_workspaces
    }

    return render(request, "sandbox_api.html", context)



@csrf_exempt
@login_required
def sandbox_run_api(request):

    if request.method != "POST":
        return JsonResponse({"error": "Only POST allowed"}, status=405)

    try:
        data = json.loads(request.body)

        print("body Data : ",data)


        api_id = data.get("api_id")
        headers = data.get("headers", {})
        body = data.get("body", {})
        query = data.get("query", {})

        print("HEADERS:", headers)
        print("BODY:", body)
        print("QUERY:", query)

        api = API.objects.get(id=api_id)

        if api.api_mode == "UAT":
            base_url = api.project.uat_url
        else:
            base_url = api.project.base_url

        if not base_url:
            return JsonResponse({"error": "Base URL not configured"}, status=400)

        # FULL URL
        url = f"{base_url.rstrip('/')}/{(api.endpoint or '').lstrip('/')}"

        print("URL : ", url)

        #  QUERY PARAMS
        if query:
            params = "&".join([f"{k}={v}" for k, v in query.items()])
            url = f"{url}?{params}"

        start = time.time()

        response = requests.request(
            method=api.method,
            url=url,
            headers=headers,
            json=body if api.method != "GET" else None
        )


        end = time.time()

        try:
            response_data = response.json()
        except:
            response_data = response.text

        print("api reponse : ",response_data)
        

        return JsonResponse({
            "status": response.status_code,
            "time": round((end - start) * 1000, 2),
            "response": response_data,
            "final_url": url
        })

    except API.DoesNotExist:
        return JsonResponse({"error": "API not found"}, status=404)

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


from django.db.models import Q

@login_required
def global_api_list_page(request):
    search_query = request.GET.get('search', '')

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    apis = API.objects.select_related('project', 'module', 'work_space').filter(
        Q(user=request.user, is_deleted=False) |
        Q(work_space__in=shared_workspaces,
          project__visibility__iexact="Public",
          is_deleted=False)
    )

    if search_query:
        apis = apis.filter(api_name__icontains=search_query)

    apis = apis.order_by('-created_at').distinct()

    context = {
        'apis': apis,
        'search_query': search_query,
        'shared_workspaces': shared_workspaces
    }

    return render(request, 'list_api.html', context)





@login_required
def global_api_create_page(request):
    projects = Project.objects.filter(user=request.user)

    if request.method == 'POST':

        api_name = request.POST.get('api_name')
        project_id = request.POST.get('project_id')
        module_id = request.POST.get('module_id')
        method = request.POST.get('method')
        endpoint = request.POST.get('endpoint')
        description = request.POST.get('description')

        api_mode = request.POST.get('api_mode')
        status_code = request.POST.get('status_code')
        request_type = request.POST.get('request_type')
        response_type = request.POST.get('response_type')

        is_active = bool(request.POST.get('is_active'))
        is_query_parameters = bool(request.POST.get('is_query_parameters'))
        is_body = bool(request.POST.get('is_body'))
        is_token_required = bool(request.POST.get('is_token_required'))
        is_header_required = bool(request.POST.get('is_header_required'))

        try:
            query_parameters = json.loads(request.POST.get('query_parameters') or "{}")
        except:
            query_parameters = None

        try:
            body = json.loads(request.POST.get('body') or "{}")
        except:
            body = None

        try:
            sucessess_response = json.loads(request.POST.get('sucessess_response') or "{}")
        except:
            sucessess_response = None

        try:
            error_response = json.loads(request.POST.get('error_response') or "{}")
        except:
            error_response = None

        header_ids = request.POST.getlist('headers')
        token_ids = request.POST.getlist('tokens')

        if not api_name or not project_id or not module_id or not endpoint:
            messages.error(request, 'Required fields missing')
            return redirect('global_api_create_page')

        project = get_object_or_404(Project, id=project_id, user=request.user)
        module = get_object_or_404(Module, id=module_id, project=project)

        with transaction.atomic():

            api = API.objects.create(
                api_name=api_name,
                project=project,
                module=module,
                work_space=project.work_space,
                user=request.user,
                method=method,
                endpoint=endpoint,
                description=description,
                api_mode=api_mode,
                status_code=status_code,
                request_type=request_type,
                response_type=response_type,
                is_active=is_active,
                is_query_parameters=is_query_parameters,
                is_body=is_body,
                is_token_required=is_token_required,
                is_header_required=is_header_required,
                query_parameters=query_parameters,
                body=body,
                sucessess_response=sucessess_response,
                error_response=error_response,
            )

            api.headers.set(header_ids)
            api.tokens.set(token_ids)

            api_count = API.objects.filter(user=request.user).count()

            if api_count == 1:
                wallet, _ = Coins.objects.get_or_create(user=request.user)

                wallet.total_coins += Decimal("100.00")
                wallet.save()

        messages.success(request, 'API Created Successfully')
        return redirect('global_api_list_page')

    context = {
        'projects': projects,
        'methods': API.HTTP_METHODS,
        'api_modes': API.API_MODE,
        'status_codes': API.STATUS_CODE,
        'request_types': API.REQUEST_TYPE,
        'response_types': API.RESPONSE_TYPE,
    }

    return render(request, 'add_api.html', context)



@login_required
def global_api_edit_page(request, id):
    api = get_object_or_404(API, id=id, user=request.user)
    projects = Project.objects.filter(user=request.user)

    if request.method == "POST":
        import json

        api.api_name = request.POST.get('api_name')
        api.project_id = request.POST.get('project_id')
        api.module_id = request.POST.get('module_id')
        api.method = request.POST.get('method')
        api.endpoint = request.POST.get('endpoint')
        api.description = request.POST.get('description')
        api.api_mode = request.POST.get('api_mode')
        api.status_code = request.POST.get('status_code')
        api.request_type = request.POST.get('request_type')
        api.response_type = request.POST.get('response_type')

        api.is_active = 'is_active' in request.POST           # ✅ FIXED: checkbox fix
        api.is_query_parameters = 'is_query_parameters' in request.POST
        api.is_body = 'is_body' in request.POST
        api.is_token_required = 'is_token_required' in request.POST
        api.is_header_required = 'is_header_required' in request.POST

        # JSON fields
        def parse_json_field(field_name, label):
            raw = request.POST.get(field_name, '').strip()
            if not raw:
                return None, None
            try:
                return json.loads(raw), None
            except json.JSONDecodeError as e:
                return None, f"Invalid JSON in {label}: {e}"

        qp, err = parse_json_field('query_parameters', 'Query Params')
        if err:
            messages.error(request, err)
            return redirect(request.path)
        api.query_parameters = qp

        body, err = parse_json_field('body', 'Body')
        if err:
            messages.error(request, err)
            return redirect(request.path)
        api.body = body

        success_resp, err = parse_json_field('sucessess_response', 'Success Response')
        if err:
            messages.error(request, err)
            return redirect(request.path)
        api.sucessess_response = success_resp

        error_resp, err = parse_json_field('error_response', 'Error Response')
        if err:
            messages.error(request, err)
            return redirect(request.path)
        api.error_response = error_resp

        api.save()

        # ✅ FIXED: convert string IDs to integers for M2M .set()
        header_ids = [int(x) for x in request.POST.getlist('headers') if x.strip().isdigit()]
        token_ids  = [int(x) for x in request.POST.getlist('tokens')  if x.strip().isdigit()]

        api.headers.set(header_ids)
        api.tokens.set(token_ids)

        messages.success(request, "API Updated Successfully ✅")
        return redirect("global_api_list_page")

    import json

    header_ids = list(api.headers.values_list('id', flat=True))
    token_ids  = list(api.tokens.values_list('id', flat=True))

    success_json = json.dumps(api.sucessess_response, indent=2) if api.sucessess_response else ""
    error_json   = json.dumps(api.error_response, indent=2)     if api.error_response     else ""
    query_params_json = json.dumps(api.query_parameters, indent=2) if api.query_parameters else ""  # ✅ ADD
    body_json         = json.dumps(api.body, indent=2)             if api.body             else ""  # ✅ ADD

    context = {
        "api": api,
        "projects": projects,
        "methods": API.HTTP_METHODS,
        "api_modes": API.API_MODE,
        "status_codes": API.STATUS_CODE,
        "request_types": API.REQUEST_TYPE,
        "response_types": API.RESPONSE_TYPE,
        "header_ids": json.dumps(header_ids),
        "token_ids":  json.dumps(token_ids),
        "success_json": success_json,
        "error_json": error_json,
        "query_params_json": query_params_json,  
        "body_json": body_json,                
    }
    return render(request, "update_api.html", context)




def delete_api(request, id):
    api = get_object_or_404(API, id=id)

    # security check (IMPORTANT)
    if api.project.user != request.user:
        messages.error(request, "You are not allowed to delete this API.")
        return redirect(request.META.get('HTTP_REFERER'))

    api.delete()
    messages.success(request, "API deleted successfully.")

    return redirect(request.META.get('HTTP_REFERER'))



@login_required
def module_list_page(request):
    search_query = request.GET.get('search', '')

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    modules = Module.objects.select_related('project', 'work_space').filter(
        Q(project__user=request.user) |
        Q(project__work_space__in=shared_workspaces, project__visibility__iexact="Public")
    )

    if search_query:
        modules = modules.filter(module_name__icontains=search_query)

    modules = modules.order_by('-created_at').distinct()

    return render(request, 'list_module.html', {
        'modules': modules,
        'search_query': search_query,
        'shared_workspaces': shared_workspaces
    })



@login_required
def module_create_page(request):

    if request.method == "POST":
        module_name = request.POST.get("module_name")
        project_id = request.POST.get("project_id")
        description = request.POST.get("description", "")

        if not module_name or not project_id:
            messages.error(request, "Module name and project required")
            return redirect("module_create_page")

        project = Project.objects.filter(id=project_id, user=request.user).first()
        if not project:
            messages.error(request, "Project not found")
            return redirect("module_create_page")

        with transaction.atomic():

            Module.objects.create(
                module_name=module_name,
                description=description,
                project=project,
            )

            module_count = Module.objects.filter(project__user=request.user).count()

            if module_count == 1:
                wallet, _ = Coins.objects.get_or_create(user=request.user)

                wallet.total_coins += Decimal("50.00")
                wallet.save()

        messages.success(request, "Module created successfully")
        return redirect("module_list_page")

    projects = Project.objects.filter(user=request.user)
    return render(request, "add_module.html", {"projects": projects})


@login_required
def module_update_page(request, id):
    module = get_object_or_404(Module, id=id, project__user=request.user)
    projects = Project.objects.filter(user=request.user)
    
    if request.method == 'POST':
        module_name = request.POST.get('module_name')
        description = request.POST.get('description', '')
        project_id = request.POST.get('project_id')
        
        if not module_name or not project_id:
            messages.error(request, 'Module Name and Project are required.')
            return redirect('module_update_page', id=id)
            
        project = get_object_or_404(Project, id=project_id, user=request.user)
        
        module.module_name = module_name
        module.description = description
        module.project = project
        module.work_space = project.work_space
        module.save()
        
        messages.success(request, 'Module updated successfully.')
        return redirect('module_list_page')
        
    return render(request, 'update_module.html', {'module': module, 'projects': projects})


def delete_module(request, id):
    module = get_object_or_404(Module, id=id)

    if module.project and module.project.user != request.user:
        messages.error(request, "You are not allowed to delete this module.")
        return redirect(request.META.get('HTTP_REFERER'))

    module.delete()
    messages.success(request, "Module deleted successfully.")

    return redirect(request.META.get('HTTP_REFERER'))



@login_required
def header_list_page(request):
    search_query = request.GET.get('search', '')

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    headers_list = Header.objects.select_related('project', 'work_space').filter(
        Q(project__user=request.user) |
        Q(project__work_space__in=shared_workspaces, project__visibility__iexact="Public")
    )

    if search_query:
        headers_list = headers_list.filter(key__icontains=search_query)

    headers_list = headers_list.order_by('-created_at').distinct()

    return render(request, 'list_header.html', {
        'headers_list': headers_list,
        'search_query': search_query,
        'shared_workspaces': shared_workspaces
    })


@login_required
def header_create_page(request):
    projects = Project.objects.filter(user=request.user)
    
    if request.method == 'POST':
        key = request.POST.get('key')
        value = request.POST.get('value')
        project_id = request.POST.get('project_id')
        is_active = request.POST.get('is_active') == 'on'
        
        if not key or not value or not project_id:
            messages.error(request, 'Key, Value and Project are required.')
            return redirect('header_create_page')
            
        project = get_object_or_404(Project, id=project_id, user=request.user)
        
        with transaction.atomic():  

            Header.objects.create(
                key=key,
                value=value,
                project=project,
                work_space=project.work_space,
                is_active=is_active,
            )

            header_count = Header.objects.filter(project__user=request.user).count()

            if header_count == 1:
                wallet, _ = Coins.objects.get_or_create(user=request.user)

                wallet.total_coins += Decimal("40.00")
                wallet.save()

        messages.success(request, 'Header created successfully.')
        return redirect('header_list_page')
        
    return render(request, 'add_header.html', {'projects': projects})

@login_required
def header_update_page(request, id):
    header_obj = get_object_or_404(Header, id=id, project__user=request.user)
    projects = Project.objects.filter(user=request.user)
    
    if request.method == 'POST':
        key = request.POST.get('key')
        value = request.POST.get('value')
        project_id = request.POST.get('project_id')
        is_active = request.POST.get('is_active') == 'on'
        
        if not key or not value or not project_id:
            messages.error(request, 'Key, Value and Project are required.')
            return redirect('header_update_page', id=id)
            
        project = get_object_or_404(Project, id=project_id, user=request.user)
        
        header_obj.key = key
        header_obj.value = value
        header_obj.project = project
        header_obj.work_space = project.work_space
        header_obj.is_active = is_active
        header_obj.save()
        
        messages.success(request, 'Header updated successfully.')
        return redirect('header_list_page')
        
    return render(request, 'update_header.html', {'header_obj': header_obj, 'projects': projects})


def delete_header(request, id):
    header = get_object_or_404(Header, id=id)

    if header.project and header.project.user != request.user:
        messages.error(request, "You are not allowed to delete this header.")
        return redirect(request.META.get('HTTP_REFERER'))

    header.delete()
    messages.success(request, "Header deleted successfully.")

    return redirect(request.META.get('HTTP_REFERER'))


@login_required
def token_list_page(request):
    search_query = request.GET.get('search', '')

    shared_workspaces = WorkSpace.objects.filter(
        workspaceshare__to_user=request.user,
        workspaceshare__status="accepted"
    )

    tokens = APIToken.objects.select_related('project', 'work_space').filter(
        Q(project__user=request.user) |
        Q(project__work_space__in=shared_workspaces, project__visibility__iexact="Public")
    )

    if search_query:
        tokens = tokens.filter(token__icontains=search_query)

    tokens = tokens.order_by('-created_at').distinct()

    return render(request, 'list_token.html', {
        'tokens': tokens,
        'search_query': search_query,
        'shared_workspaces': shared_workspaces   
    })



@login_required
def token_create_page(request):
    projects = Project.objects.filter(user=request.user)
    token_types = APIToken.TOKEN_TYPE
    
    if request.method == 'POST':
        token_type = request.POST.get('token_type')
        token_val = request.POST.get('token')
        project_id = request.POST.get('project_id')
        is_active = request.POST.get('is_active') == 'on'
        
        if not token_type or not token_val or not project_id:
            messages.error(request, 'Token Type, Token Value and Project are required.')
            return redirect('token_create_page')
            
        project = get_object_or_404(Project, id=project_id, user=request.user)
        
        with transaction.atomic():  

            APIToken.objects.create(
                token_type=token_type,
                token=token_val,
                project=project,
                work_space=project.work_space,
                is_active=is_active,
            )

            token_count = APIToken.objects.filter(project__user=request.user).count()

            if token_count == 1:
                wallet, _ = Coins.objects.get_or_create(user=request.user)

                wallet.total_coins += Decimal("40.00")
                wallet.save()

        messages.success(request, 'Token created successfully.')
        return redirect('token_list_page')
        
    return render(request, 'add_token.html', {'projects': projects, 'token_types': token_types})




@login_required
def token_update_page(request, id):
    token_obj = get_object_or_404(APIToken, id=id, project__user=request.user)
    projects = Project.objects.filter(user=request.user)
    token_types = APIToken.TOKEN_TYPE
    
    if request.method == 'POST':
        token_type = request.POST.get('token_type')
        token_val = request.POST.get('token')
        project_id = request.POST.get('project_id')
        is_active = request.POST.get('is_active') == 'on'
        
        if not token_type or not token_val or not project_id:
            messages.error(request, 'Token Type, Token Value and Project are required.')
            return redirect('token_update_page', id=id)
            
        project = get_object_or_404(Project, id=project_id, user=request.user)
        
        token_obj.token_type = token_type
        token_obj.token = token_val
        token_obj.project = project
        token_obj.work_space = project.work_space
        token_obj.is_active = is_active
        token_obj.save()
        
        messages.success(request, 'Token updated successfully.')
        return redirect('token_list_page')
        
    return render(request, 'update_token.html', {'token_obj': token_obj, 'projects': projects, 'token_types': token_types})


def delete_token(request, id):
    token = get_object_or_404(APIToken, id=id)

    if token.project and token.project.user != request.user:
        messages.error(request, "You are not allowed to delete this token.")
        return redirect(request.META.get('HTTP_REFERER'))

    token.delete()
    messages.success(request, "API Token deleted successfully.")

    return redirect(request.META.get('HTTP_REFERER'))





def export_api_pdf(request, api_id):

    api = API.objects.get(id=api_id)

    response = HttpResponse(content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="{api.api_name}.pdf"'

    doc = SimpleDocTemplate(response, pagesize=A4)
    styles = getSampleStyleSheet()
    elements = []

    # 🔥 CUSTOM STYLES
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Title'],
        fontSize=20,
        leading=24
    )

    heading_style = ParagraphStyle(
        'HeadingStyle',
        parent=styles['Heading2'],
        fontSize=14,
        leading=18
    )

    normal_style = ParagraphStyle(
        'NormalStyle',
        parent=styles['Normal'],
        fontSize=11,
        leading=15
    )

    code_style = ParagraphStyle(
        'CodeStyle',
        parent=styles['Normal'],
        fontName="Courier",
        fontSize=10,
        leading=14
    )

    # 🔥 TITLE
    elements.append(Paragraph(f"<b>{api.api_name}</b>", title_style))
    elements.append(Spacer(1, 14))

    # 🔥 BASIC INFO
    elements.append(Paragraph(f"<b>Method:</b> {api.method}", normal_style))
    elements.append(Paragraph(f"<b>Endpoint:</b> {api.endpoint}", normal_style))
    elements.append(Paragraph(f"<b>Description:</b> {api.description or '-'}", normal_style))
    elements.append(Spacer(1, 14))

    # 🔥 HEADERS
    if api.is_header_required and api.headers.exists():
        elements.append(Paragraph("<b>Headers</b>", heading_style))
        elements.append(Spacer(1, 8))

        header_data = [["Key", "Value"]]

        for h in api.headers.all():
            header_data.append([h.key, h.value])

        table = Table(header_data)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0,0), (-1,0), colors.grey),
            ("TEXTCOLOR", (0,0), (-1,0), colors.white),
            ("GRID", (0,0), (-1,-1), 1, colors.black),
            ("FONTSIZE", (0,0), (-1,-1), 10),
        ]))

        elements.append(table)
        elements.append(Spacer(1, 14))

    # 🔥 TOKEN
    if api.is_token_required and api.tokens.exists():
        elements.append(Paragraph("<b>Authorization Token</b>", heading_style))
        elements.append(Spacer(1, 8))

        for t in api.tokens.all():
            elements.append(Paragraph(f"{t.token_type}: {t.token}", normal_style))

        elements.append(Spacer(1, 14))

    # 🔥 QUERY PARAMS
    if api.is_query_parameters and api.query_parameters:
        elements.append(Paragraph("<b>Query Parameters</b>", heading_style))
        elements.append(Spacer(1, 8))

        formatted_query = json.dumps(api.query_parameters, indent=2)
        elements.append(Paragraph(formatted_query.replace("\n", "<br/>"), code_style))

        elements.append(Spacer(1, 14))

    # 🔥 BODY
    if api.is_body and api.body:
        elements.append(Paragraph("<b>Request Body</b>", heading_style))
        elements.append(Spacer(1, 8))

        formatted_body = json.dumps(api.body, indent=2)
        elements.append(Paragraph(formatted_body.replace("\n", "<br/>"), code_style))

        elements.append(Spacer(1, 14))

    # 🔥 SUCCESS RESPONSE
    if api.sucessess_response:
        elements.append(Paragraph("<b>Success Response</b>", heading_style))
        elements.append(Spacer(1, 8))

        formatted_success = json.dumps(api.sucessess_response, indent=2)
        elements.append(Paragraph(formatted_success.replace("\n", "<br/>"), code_style))

        elements.append(Spacer(1, 14))

    # 🔥 ERROR RESPONSE
    if api.error_response:
        elements.append(Paragraph("<b>Error Response</b>", heading_style))
        elements.append(Spacer(1, 8))

        formatted_error = json.dumps(api.error_response, indent=2)
        elements.append(Paragraph(formatted_error.replace("\n", "<br/>"), code_style))

    doc.build(elements)

    return response