# Project Report: API Doc Platform

## 1. Introduction
The **API Doc** platform is a comprehensive, centralized software solution designed to streamline the creation, documentation, management, and testing of API (Application Programming Interface) endpoints. Built utilizing the robust Django framework, the platform is intended for development teams seeking an organized way to define API routes collaboratively, track specific metrics like latency and success rates, and manage multiple environments (such as Production and UAT). 

## 2. Problem Statement & Abstract
**Problem Statement:** Development teams often struggle with decentralized API documentation scattered across static files, wikis, or spreadsheets. Furthermore, existing tools often lack integrated environment switching (UAT vs. Production) and simple intra-team collaboration tied directly to user workspaces and subscription quotas.
**Abstract:** This project proposes a Web-based API Management and Documentation Platform. The platform enables users to register, create isolated workspaces, invite collaborators, and logically organize APIs into projects and modules. It serves as a single source of truth for backend developers exposing services, and frontend/mobile developers consuming those services.

## 3. Objectives
- To develop a secure, multi-tenant workspace environment for team collaboration.
- To allow users to create and manage Projects with separate base URLs for Production and UAT.
- To meticulously capture all API endpoint details including HTTP methods, payloads (JSON, XML), query parameters, and custom headers.
- To implement a robust Activity Logging system that traces and audits system interactions.
- To provide a built-in subscription and plan mechanism to handle SaaS-like limits on resources.

## 4. Hypothesis
By providing a unified, centralized platform that tightly couples API documentation with dynamic environment URLs and team workspaces, software development teams can reduce integration errors by up to 40% and significantly decrease developer onboarding time. 

## 5. Methodology and Project Plan
The project follows an **Agile Software Development Methodology**:
- **Sprint 1 (Architecture):** Setting up the monolithic Django architecture, defining applications (`auth_users`, `work_space`, `projects`, `apis`), and database schemas.
- **Sprint 2 (Authentication & Plans):** Implementing custom user models, OTP-based login workflows, and subscription constraints.
- **Sprint 3 (Core Models):** Building out workspaces, projects, modules, and complex API endpoint entity models.
- **Sprint 4 (UI/UX & Testing):** Developing frontend templates, running unit tests, and verifying API response metrics.

## 6. Feasibility Study
- **Technical Feasibility:** Highly feasible. Using Python, Django, and Django REST Framework (DRF) is an industry-standard stack known for rapid development securely.
- **Operational Feasibility:** The platform mimics the logical mental models of developers (Workspaces -> Projects -> Endpoints), creating high operational adoption likelihood.
- **Economic Feasibility:** Leveraging open-source technologies (Python, SQLite/PostgreSQL) keeps overhead costs strictly tied to hosting infrastructure, ensuring economic viability.

## 7. Functional Requirements
1. **User Authentication:** Users must be able to log in, register, and verify their identities via OTP.
2. **Workspace Management:** Users can create workspaces and invite other registered users via Workspace Share logic.
3. **Project & Module Definition:** Users can create Projects inside a workspace and further divide them into functional Modules.
4. **API Endpoint Management:** Users can define endpoints heavily, specifying Methods, Auth Tokens, Headers, Request Body, and Expected Responses.
5. **Subscription & Quota Management:** System must prevent users from exceeding limits (e.g., max APIs) based on their active Plan.
6. **Activity Auditing:** The system logs every significant action (e.g., API_CREATED, SUBSCRIPTION_CHANGED).

## 8. Non-Functional Requirements
1. **Security:** System must protect endpoints using proper session/token validation and prevent cross-tenant data leakage.
2. **Performance:** Database lookups for API endpoints must be fast.
3. **Usability:** The interface must cleanly present dense JSON structures and complex REST specifications.
4. **Scalability:** The system design must effortlessly scale from a local SQLite database to a managed robust relational database (like PostgreSQL).

## 9. Software Requirements
- **Backend Framework:** Python 3.10+, Django 5.2.x, Django REST Framework.
- **Database:** SQLite3 (Local Phase) / PostgreSQL (Production Phase).
- **Frontend Tools:** HTML5, CSS3, JavaScript, Django Templates.
- **Environment Management:** `python-decouple`.

## 10. Hardware Requirements
- **Development Environment:** Dual-Core Processor, 8GB RAM, 10GB Storage.
- **Production Server (Minimum):** 2 vCPU, 4GB RAM, 20GB SSD Storage (Cloud Provider like AWS, DigitalOcean, or Azure).

## 11. DFD (Data Flow Diagram)

```mermaid
graph TD;
    User-->|Authenticates/OTP|AuthSystem;
    AuthSystem-->|Generates Session|User;
    User-->|Creates/Invites|Workspace;
    Workspace-->|Hosts|Project;
    Project-->|Divided into|Module;
    Module-->|Contains|API_Endpoints;
    API_Endpoints-->|Defines|Headers_Tokens_Payloads;
    User-->|Interacts|ActivityLog;
```

## 12. ER (Entity-Relationship) Diagram

```mermaid
erDiagram
    USER ||--o{ WORKSPACE : owns
    USER ||--o{ SUBSCRIPTION : holds
    WORKSPACE ||--o{ PROJECT : contains
    PROJECT ||--o{ MODULE : categorizes
    MODULE ||--o{ API : contains
    API }o--o{ HEADER : uses
    API }o--o{ APITOKEN : requires
    USER }|--o{ ACTIVITYLOG : triggers
```

## 13. Use Case Diagram

```mermaid
usecaseDiagram
    actor Developer
    actor Admin
    
    Developer --> (Login via OTP)
    Developer --> (Create Workspace)
    Developer --> (Invite Team Members)
    Developer --> (Create Project)
    Developer --> (Define API Endpoint)
    
    Admin --> (Manage Subscription Plans)
    Admin --> (View Activity Logs)
```

## 14. Class Diagram
Below represents the core logical class relations derived from Django Models:

```mermaid
classDiagram
    class User {
        +String phone_number
        +Date dob
        +Boolean isEmailVerified
        +String bio
        +login_via_otp()
    }
    class WorkSpace {
        +String name
        +String visibility
        +invite_users()
    }
    class Project {
        +String project_name
        +String base_url
        +String uat_url
        +String project_mode
    }
    class API {
        +String endpoint
        +String method
        +JSON query_parameters
        +JSON body
        +String request_type
        +validate_schema()
    }
    User "1" -- "*" WorkSpace : Owner
    WorkSpace "1" -- "*" Project : Hosts
    Project "1" -- "*" API : Contains
```

## 15. Database Tables
Key database tables generated by Django ORM mappings:
- `auth_users_user`: Stores core identity data (username, email, password hashes, phone_number).
- `auth_users_plan` & `auth_users_subscription`: Stores Stripe-like billing tiers and user subscription statuses.
- `auth_users_activitylog`: High-frequency table tracking exact actions, statuses, IP addresses, and response arrays.
- `work_space_workspace`: Stores multi-tenant container records.
- `work_space_workspaceshare`: Stores invite statuses (`pending`, `accepted`).
- `projects_project`: Stores top-level applications, linking URLs to modes.
- `apis_module`: Stores sub-categories for project APIs.
- `apis_api`: Stores the bulk data of endpoints (Methods, Paths, Expected JSON, Status codes).
- `apis_header` & `apis_apitoken`: Relational tables tied to many APIs.

## 16. Testing
- **Unit Testing:** Using Django's built-in `TestCase` classes to ensure constraints (like plan limits) hold true.
- **Integration Testing:** Validating that assigning an `API` object dynamically links via ForeignKeys properly to `Modules` and `Workspaces`.
- **Manual/UI Testing:** Interacting through the templated frontend ensuring state changes appropriately reflect in the database.

## 17. Limitations
- **Simulated Execution:** Currently, the platform documents APIs thoroughly, but acts solely as a central repository rather than a live reverse-proxy or API Gateway.
- **Synchronous Constraints:** Django 5 is used primarily synchronously here; high-traffic simultaneous API mock requests might require transition to ASGI/Async views.

## 18. Future Scope
- **Postman/Swagger Import/Export:** Allowing users to seamlessly import OpenAPI JSON specs directly into the platform to auto-generate Modules and Endpoints.
- **Mock Server Capability:** Establishing dynamic generic views that parse an `API` object's `success_response` and serve it live at a generated mock URL.
- **Automated Synthetic Testing:** Scheduling runners to routinely ping the `base_url` + `endpoint` to automatically update the `success_rate` and `avg_response_time` metrics on the API model.

## 19. Conclusion
The API Doc platform successfully implements a highly granular, scalable architecture for API documentation and workspace collaboration. By intertwining strong user management, subscription limits, and robust data models that mirror HTTP protocols (Headers, Methods, Request Types), it creates a stable foundation capable of enterprise-level functionality and SaaS deployment.

## 20. References
1. **Django Documentation:** https://docs.djangoproject.com/en/5.2/
2. **Django REST Framework:** https://www.django-rest-framework.org/
3. **Python-Decouple:** https://pypi.org/project/python-decouple/
4. Software Engineering methodologies (Agile practices).
