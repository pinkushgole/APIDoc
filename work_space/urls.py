from django.urls import path
from .views import (workspace_create, GetWorkSpace, dashboard_view, UpdateWorkSpace, 
                    delete_workspace, workspace_list_page, public_workspace_list_page, private_workspace_list_page, 
                    contact_us_page, about_page, send_workspace_email,workspace_requests, accept_request,reject_request,
                    update_workspace
)

urlpatterns = [
    path("work_space/create/", workspace_create, name="workspace_create"),
    path("workspace/update/<int:id>/", update_workspace, name="update_workspace"),
    path('list-workspace-page/', workspace_list_page, name="list_workspace_page"),
    path('public-workspace-page/', public_workspace_list_page, name="public_workspace_page"),
    path('private-workspace-page/', private_workspace_list_page, name="private_workspace_page"),
    path("work_space/delete/<int:id>/", delete_workspace, name="workspace_delete"),
    path('dashboard/', dashboard_view, name="dashboard"),
    path('contact-us/', contact_us_page, name="contact_us_page"),
    path('about/', about_page, name="about_page"),
    path('send-workspace/<int:id>/', send_workspace_email, name='send_workspace_email'),
    path('requests/',workspace_requests, name='workspace_requests'),
    path('accept-request/<int:id>/', accept_request, name='accept_request'),
    path('reject-request/<int:id>/', reject_request, name='reject_request'),

    #rest api
    path('get-workspace/<int:id>', GetWorkSpace.as_view(), name="get_workspace"),
    path('update-workspace/<int:id>', UpdateWorkSpace.as_view(), name="workspace_update"),

]
