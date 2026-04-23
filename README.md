# API Doc

## Overview
**API Doc** is a robust Django-based application designed to manage, document, and analyze API endpoints. It serves as a comprehensive platform where users can create workspaces, manage projects, and define API endpoints complete with custom headers, tokens, request bodies, and expected responses.

## Tech Stack
*   **Framework**: Django 5.2.x
*   **Database**: SQLite3 (default, configurable to others)
*   **API Framework**: Django Rest Framework (DRF)
*   **Frontend Templates**: Django Templates
*   **Authentication**: Custom User model, OTP-based login/registration, TokenAuthentication (via DRF)

## App Architecture

The project is split into several distinct Django applications:

*   **`auth_users`**: Manages user authentication, subscription, billing, and system-wide activity logging. Implements a custom User model and handles OTP-based logins and plan subscriptions (Base, Upgrade, Premium).
*   **`work_space`**: Handles collaboration spaces where users can organize their projects and invite others. Supports public/private visibility and workspace sharing.
*   **`projects`**: Serves as the hierarchical layer within workspaces to segment distinct applications or client services. Stores environment configurations like `base_url` and `uat_url`.
*   **`apis`**: The core technical module. Manages the granular details of every API defined, including robust models for endpoints, metrics, payloads, headers, and tokens. APIs are grouped by `Module`.
*   **`email_service` & `admin_user`**: Utility applications. `email_service` handles OTPs, notifications, and alerts. `admin_user` provides back-office tools for site administrators.

## Data Hierarchy

The platform is designed around a clear top-down structural hierarchy:

```text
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

## Notable Features
*   **Activity Auditing**: Detailed instrumentation of user behavior and application performance, logging requests, payloads, response times, and IP addresses.
*   **Dynamic Project Environments**: Easily swap between PRODUCTION and UAT base URLs for testing.
*   **Monetization Built-in**: Strong foundations for SaaS usage limits based on subscription plans.
*   **Decoupled Configuration**: Uses `python-decouple` to inject secrets and environment variables, keeping sensitive keys secure.

## Getting Started For Development

1.  Clone the repository.
2.  Update the `.env` file at the root in relation to configurations in `settings.py`.
3.  Install dependencies (e.g., via `pip install -r requirements.txt`).
4.  Apply missing database migrations:
    ```bash
    python manage.py makemigrations
    python manage.py migrate
    ```
5.  Create a superuser:
    ```bash
    python manage.py createsuperuser
    ```
6.  Run the local development server:
    ```bash
    python manage.py runserver
    ```
