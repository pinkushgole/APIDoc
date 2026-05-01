from django.urls import path
from .views import (
    CreateModule,
    UpdateModule,
    DeleteModule,
    GetModule,
    GetProjectModules,
    CreateHeader,
    UpdateHeader,
    DeleteHeader,
    GetHeader,
    GetProjectHeaders,
    CreateAPIToken,
    UpdateAPIToken,
    DeleteAPIToken,
    GetAPIToken,
    GetAPIToken,
    GetProjectTokens,
    api_list_page,
    api_create_page,
    api_sandbox_page,
    module_list_page,
    module_create_page,
    module_update_page,
    header_list_page,
    header_create_page,
    header_update_page,
    token_list_page,
    token_create_page,
    token_update_page,
    token_list_page,
    token_create_page,
    token_update_page,
    global_api_list_page,
    global_api_create_page,
    GetProjectHeaderToken,
    global_api_edit_page,
    sandbox_run_api,
    export_api_pdf,
    delete_api,
    delete_module,
    delete_header,
    delete_token
)

urlpatterns = [
    # rest Module
    path("module/create/", CreateModule.as_view()),
    path("module/update/<int:id>", UpdateModule.as_view()),
    path("module/delete/<int:id>", DeleteModule.as_view()),
    path("module/<int:id>", GetModule.as_view()),
    path("module/project/<int:project_id>", GetProjectModules.as_view()),

   # rest APIToken
    path("token/create/", CreateAPIToken.as_view()),
    path("token/update/<int:id>/", UpdateAPIToken.as_view()),
    path("token-api/delete/<int:id>/", DeleteAPIToken.as_view()),
    path("token/<int:id>/", GetAPIToken.as_view()),
    path("token/project/<int:project_id>/", GetProjectTokens.as_view()),

    # rest Header
    path("header/create/", CreateHeader.as_view()),
    path("header/update/<int:id>/", UpdateHeader.as_view()),
    path("header/delete-one/<int:id>/", DeleteHeader.as_view()),
    path("header/<int:id>/", GetHeader.as_view()),
    path("header/project/<int:project_id>/", GetProjectHeaders.as_view()),

    path("project-data/<int:id>", GetProjectHeaderToken.as_view()),

    # --- Template UI Routes ---
    # APIs
    # APIs (Project Specific)
    path("list/<int:project_id>/", api_list_page, name="api_list_page"),
    path("create/<int:project_id>/", api_create_page, name="api_create_page"),

    
    path("sandbox/<int:api_id>/", api_sandbox_page, name="api_sandbox_page"),
    path("run-api/", sandbox_run_api, name="run_api"),

    # APIs (Global)
    path("api/list/", global_api_list_page, name="global_api_list_page"),
    path("api/add/", global_api_create_page, name="global_api_create_page"),
    path("api/edit/<int:id>/", global_api_edit_page, name="global_api_edit_page"),
    path('api/delete/<int:id>/', delete_api, name='delete_api'),

    # Modules
    path("module/list/", module_list_page, name="module_list_page"),
    path("module/add/", module_create_page, name="module_create_page"),
    path("module/edit/<int:id>/", module_update_page, name="module_update_page"),
    path('module/delete/<int:id>/', delete_module, name='delete_module'),
    

    # Headers
    path("header/list/", header_list_page, name="header_list_page"),
    path("header/add/", header_create_page, name="header_create_page"),
    path("header/edit/<int:id>/", header_update_page, name="header_update_page"),
    path('header/delete/<int:id>/', delete_header, name='delete_header'),

    # Tokens
    path("token/list/", token_list_page, name="token_list_page"),
    path("token/add/", token_create_page, name="token_create_page"),
    path("token/edit/<int:id>/", token_update_page, name="token_update_page"),
    path('token/delete/<int:id>/', delete_token, name='delete_token'),


    # api pdf export
    path("api/pdf/<int:api_id>/", export_api_pdf, name="export_api_pdf"),
]