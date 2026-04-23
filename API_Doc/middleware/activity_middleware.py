import time
import json
from django.utils.deprecation import MiddlewareMixin
from django.urls import resolve
from apis.models import API
from auth_users.models import ActivityLog
from projects.models import Project


class ActivityMiddleware(MiddlewareMixin):

    def process_request(self, request):
        request.start_time = time.time()

    def process_response(self, request, response):

        try:
            #  ignore static/admin
            if request.path.startswith(("/static", "/media", "/admin")):
                return response

            user = request.user if request.user.is_authenticated else None

            execution_time = (time.time() - request.start_time) * 1000

            try:
                body = json.loads(request.body.decode("utf-8")) if request.body else None
            except:
                body = None

            try:
                response_data = json.loads(response.content.decode("utf-8"))
            except:
                response_data = str(response.content[:200])

            method = request.method

            action_map = {
                "POST": "API_CREATED",
                "PUT": "API_UPDATED",
                "PATCH": "API_UPDATED",
                "DELETE": "API_DELETED",
                "GET": "API_EXECUTED",
            }

            action = action_map.get(method, "API_EXECUTED")


            status = "SUCCESS" if response.status_code < 400 else "FAILED"

            description = f"{method} {request.path}"

            api_obj = None
            project_obj = None

            try:
                resolver_match = resolve(request.path)

                api_id = resolver_match.kwargs.get("api_id") or resolver_match.kwargs.get("id")

                if api_id:
                    api_obj = API.objects.filter(id=api_id).first()
                    if api_obj:
                        project_obj = api_obj.project

            except:
                pass

            #  CREATE LOG
            ActivityLog.objects.create(
                user=user,
                action=action,
                status=status,
                description=description,
                api=api_obj,
                project=project_obj,
                request_data=body,
                response_data=response_data,
                response_time=round(execution_time, 2),
                status_code=response.status_code
            )

        except Exception as e:
            pass  # middleware kabhi crash nahi hona chahiye

        return response