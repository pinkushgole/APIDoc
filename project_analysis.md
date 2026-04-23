# API Doc Project Analysis

## Overview
**API Doc** is a robust Django-based application designed to manage, document, and analyze API endpoints. It serves as a comprehensive platform where users can create workspaces, manage projects, and define API endpoints complete with custom headers, tokens, request bodies, and expected responses.

### Tech Stack
- **Framework**: Django 5.2.x 
- **Database**: SQLite3 (default, configurable to others)
- **API Framework**: Django Rest Framework (DRF)
- **Frontend Templates**: Django Templates (with HTML files located under app-specific template directories)
- **Authentication**: Custom User model, OTP-based login/registration, TokenAuthentication (via DRF)

---

## App Architecture

The project follows a modular structure, split into several distinct Django applications, each handling a specific domain of the platform.

### 1. `auth_users` App
Manages user authentication, subscription, billing, and system-wide activity logging.

**Key Models:**
- `User`: Inherits from `AbstractUser`. Includes custom fields (`phone_number`, `dob`, `isEmailVerified`, `bio`).
- `RegisterOTP` & `LoginOTP`: Stores OTPs to facilitate secure email verification and password-less/OTP logins.
- `Plan`: Defines platform subscription tiers (`BASE`, `UPGRADE`, `PREMIUM`) including pricing, workspace/project limits, and features (e.g., custom domains, analytics).
- `Subscription`: Links a User to a specific `Plan` along with its status (`ACTIVE`, `EXPIRED`, `CANCELLED`).
- `ActivityLog`: Detailed system auditing, capturing actions such as `API_CREATED`, `LOGIN`, `SUBSCRIPTION_CHANGED`, and response monitoring data.

### 2. `work_space` App
Handles collaboration spaces where users can organize their projects and invite others.

**Key Models:**
- `WorkSpace`: A container for projects. Contains visibility options (`Public`, `Private`) and has an owner. Can invite multiple users.
- `WorkspaceShare`: Represents an invitation flow where requests can be `pending`, `accepted`, or `rejected`.
- `ContactUs`: Support ticket tracking model.

### 3. `projects` App
Serves as the next hierarchical layer within workspaces to segment distinct applications or client services.

**Key Models:**
- `Project`: Lives within a `WorkSpace` and is created by a `User`. Stores information such as `base_url`, `uat_url`, `project_mode` (Production vs UAT), and `visibility`.

### 4. `apis` App
The core technical module of the application. It manages the granular details of every API defined.

**Key Models:**
- `Module`: Further logical grouping of APIs inside a `Project` (e.g., "Auth APIs", "User APIs").
- `API`: A robust model for defining an endpoint. Includes fields for:
  - Methods (`GET`, `POST`, `PUT`, `DELETE`, etc.)
  - Metrics (`avg_response_time`, `success_rate`, `error_rate`)
  - Request/Response data formatting (`JSON`, `XML`, `FORM`, etc.)
  - Payloads (`query_parameters`, `body`, `success_response`, `error_response`)
- `Header`: Represents HTTP headers used by the `API`.
- `APIToken`: Configures tokens such as Bearer, OAuth, or API Keys.

### 5. `email_service` & `admin_user` Apps
- **`email_service`**: Responsible for the underlying utility functions used to send OTPs, notifications, and alerts.
- **`admin_user`**: Specific back-office tools for site administrators to manage users, plans, and monitor system health.

---

## Data Hierarchy & Relationships

The platform is designed around a clear top-down structural hierarchy:

```
User (Owner/Collaborator)
 └── WorkSpace (Shared environments)
      ├── Project A (e.g. Mobile App API)
      │    ├── Module 1 (Authentication)
      │    │    ├── API (Login, Register, Logout)
      │    │    └── API (Reset Password)
      │    └── Module 2 (Dashboard Data)
      │         └── API (Fetch User Feed)
      └── Project B (e.g. Admin Dashboard API)
```

**Common Relationships**:
- Almost all hierarchical entities (`Project`, `Module`, `API`, `Header`, `APIToken`) are explicitly linked up the chain via ForeignKeys (i.e., an `API` points directly to its parent `Module`, `Project`, and `WorkSpace`). This ensures strong permission isolation.

---

## Notable Features & Implementation Details

1. **Activity Auditing**: 
   The `ActivityLog` model provides heavy instrumentation of user behavior and application performance, with indexing baked in for efficient querying. It can log the exact requests, payloads, response times, and IP addresses.
2. **Dynamic Project Environments**:
   `Project` support easily swapping between `PRODUCTION` and `UAT` base URLs, which flows down to testing capabilities for the APIs.
3. **Monetization Built-in**:
   The `auth_users` app contains strong foundations for SaaS usage limits (`max_workspace`, `max_projects`, `max_apis` set natively inside the `Plan` model).
4. **Decoupled Configuration**:
   The `settings.py` file uses `python-decouple` to inject secrets and environment variables, keeping sensitive keys out of revision control (e.g., `EMAIL_HOST_PASSWORD`, credentials).

## Getting Started For Development

1. Update the `.env` file at the root in relation to configurations in `settings.py`.
2. Apply missing database migrations via `python manage.py makemigrations` and `python manage.py migrate`.
3. Create a superuser by running `python manage.py createsuperuser`.
4. Run the local development server: `python manage.py runserver`.
