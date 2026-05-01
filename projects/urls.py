from django.urls import path
from .views import (
    CreateProject, updateProject, DeleteProject, GetProject, GetWorkspaceProject,
    project_create, project_list_page, update_project_page, price_list_page, workspace_project_view,project_doc,
    project_documentation ,project_doc_pdf, delete_project, swagger_import_view, postman_import_view, project_postman_json_view
)

urlpatterns = [
    path('create-project/', CreateProject.as_view(), name="create_project"),
    path('get-project/<int:id>/', GetProject.as_view(), name="get_project"),
    path('update-project/', updateProject, name="update_project"),
    path('delete-project/<int:id>', DeleteProject.as_view(), name="delete_project"),
    path('get-workspace-project/<int:id>', GetWorkspaceProject.as_view(), name="get_workspace_project"), 
    
    # Template UI Routes
    path('project/create/', project_create, name="project_create"),
    path('project/swagger-import/', swagger_import_view, name="swagger_import"),
    path('project/postman-import/', postman_import_view, name="postman_import"),
    path('project/list/', project_list_page, name="list_project_page"),
    path('project/update/<int:id>/', update_project_page, name="update_project_page"),
    path("project/delete/<int:id>/", delete_project, name="delete_project"),
    path('pricing/', price_list_page, name="price_list_page"),

    path('workspace-project/', workspace_project_view, name="workspace_project"),
    path('project-doc/', project_doc, name="project_doc"),
    path('project-document/<int:project_id>', project_documentation, name="project_documentation"),
    path('project/<int:project_id>/pdf/', project_doc_pdf, name='project_doc_pdf'),
    path('project/<int:project_id>/postman/', project_postman_json_view, name='project_postman_json')
]
