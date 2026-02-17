# WorkflowManagementDashboard

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.5.

## Development server

To start a local development server, run:

```bash
ng serve
```

To start json server, run:
```bash
npm run json-server
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Credentials

Default credentials for login:
Admin
- Email: `admin@example.com`
- Password: `admin123`

Manager
- Email: `manager@example.com`
- Password: `manager123`

User
- Email: `user@example.com`
- Password: `user123`


## Key Architectural Decisions


1. Standalone APIs (Angular 17+)

No NgModules for features

Functional guards & interceptors

Tree-shakable providers

2. RxJS Store Pattern (instead of full NgRx)
**Reason:**
Faster development
Less boilerplate
Still scalable
Perfect for mid-size enterprise apps


## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## State Flow 

Component triggers action
        ↓
Store service updates BehaviorSubject
        ↓
HTTP request executed
        ↓
Success → update state
Error → rollback state (optimistic UI)
        ↓
Components react automatically via async pipe

## Authentication & Authorization Architecture

  **Authentication**
  Mock login via json-server

  Token stored in localStorage

  AuthService maintains current user BehaviorSubject

 **Role-Based Access**
    **Role**              	**Permissions**
    Admin	              Full CRUD, analytics
    Manager	            View + Approve
    User	              Create + View

    
## Security Layers
Route Guard (authGuard)
Role Guard (roleGuard)
Role-based UI rendering
HTTP Interceptor for token injection


## Workflow Module Architecture
- Smart Components
    WorkflowPageComponent
    DashboardPageComponent
    
  -** Responsibilities:**
    Connect to store
    Dispatch actions
    Handle filters/search

- Dumb Components
    WorkflowTableComponent
    WorkflowFormComponent
    PaginationComponent
    FilterComponent
    
    - **Responsibilities:**
    Input/Output only
    No business logic
    Fully reusable

## Performance Optimization Strategy
**Technique**                    	**Why Used**
Lazy Loading	              Reduce initial bundle size
OnPush	                    Minimize change detection cycles
TrackBy	                    Prevent DOM re-render
Debounced search	          Reduce API calls
Server-side pagination	    Handle large datasets
Async pipe	                Prevent memory leaks
Retry operator	            Resilient API calls

## Error Handling Strategy
- Global HTTP Interceptor Handles:
  Token injection
  Retry(1)
  Standardized error format
  Toast message display

- Fallback Strategy
  Retry once for network errors
  Graceful UI fallback
  Rollback optimistic state

## JSON Database Structure
Run backend:
npm run json-server
