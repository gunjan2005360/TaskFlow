# Premium Task Management Full-Stack Platform

A production-ready, beautifully designed full-stack task management platform built to industry standards. Designed for a Backend Developer Internship evaluation, this project demonstrates clean architecture, separation of concerns, secure role-based authorization, automated token refreshes, and advanced UI experiences.

---

## 🌟 Key Features

1. **Robust Authentication**: Secure registration and login using JWT access/refresh tokens. Hashes passwords using modern `bcrypt` algorithms.
2. **Role-Based Access Control (RBAC)**: Supports `user` and `admin` roles:
   - **`user`**: Creates, updates, soft-deletes, and searches only their *own* tasks.
   - **`admin`**: Full auditing capabilities. Can view all registered platform users, view all tasks, and delete any task globally.
3. **Task Management Module**: High-performance CRUD operations with soft-delete, title-based text search, status filters, and cursor/page pagination.
4. **API Standards & Global Exceptions**: RESTful JSON responses wrapped in a uniform schema with standardized HTTP status codes and custom validation handlers.
5. **Secure Environment Controls**: Dynamic configurations powered by Pydantic settings.
6. **Logging Middleware**: Logs incoming methods, endpoints, status codes, and precise duration benchmarks (in milliseconds) with automated header injections.
7. **Premium Front-End Interface**: Elegant HSL dark-themed UI featuring custom typography (Outfit), glassmorphic card overlays, full reactive search debouncing, custom pagination, edit modals, and floating toast notifications.
8. **Dockerized Deployments**: Production-ready Docker orchestrations for Frontend, Backend, and PostgreSQL databases out of the box.

---

## 🛠️ Technology Stack

### Backend
- **Core**: FastAPI (Python 3.11)
- **Database ORM**: SQLAlchemy 2.0
- **Migrations**: Alembic
- **Database Engine**: PostgreSQL
- **Security**: PyJWT (python-jose), Passlib (bcrypt)
- **Validation**: Pydantic v2
- **Server**: Uvicorn

### Frontend
- **Core Framework**: React 19 + Vite 8
- **Routing**: React Router v6
- **HTTP client**: Axios (custom configured with automatic 401 token refresh interceptors)
- **Styling**: Vanilla CSS (Harmony HSL customized dark scheme + smooth micro-animations)

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Frontend [React Frontend Container]
        UI[React UI Components] --> Client[Axios Client with Interceptors]
        Client --> AuthCtx[Auth & Alert Context]
    end

    subgraph Backend [FastAPI Backend Container]
        Route[API Routers /api/v1] --> Middleware[Logging Middleware]
        Middleware --> Auth[Auth Services]
        Middleware --> Task[Task Services]
        Auth --> RepoU[User Repository]
        Task --> RepoT[Task Repository]
    end

    subgraph Database [Database Container]
        RepoU --> PG[(PostgreSQL Database)]
        RepoT --> PG
    end
```

---

## 🚀 Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) and Docker Compose installed.
- **Or** local dev tools (Python 3.11+, Node.js 20+, PostgreSQL).

---

### Option A: Running with Docker Compose (Recommended)

To launch the entire stack (Database, FastAPI, Nginx Frontend) in one command:

1. Clone or extract the project files into your working directory.
2. In the root directory, run:
   ```bash
   docker-compose up --build
   ```
3. Docker will download resources, compile the images, build React assets, and launch:
   - **Frontend UI**: http://localhost
   - **Backend API**: http://localhost:8000
   - **Interactive API Docs (Swagger UI)**: http://localhost:8000/docs
   - **PostgreSQL Database**: Port `5432`

---

### Option B: Local Manual Setup

If you prefer to run services manually for local development:

#### 1. Setup PostgreSQL Database
- Create a PostgreSQL database called `taskdb`.
- User: `postgres`, Password: `postgres`, Port: `5432`.

#### 2. Start Backend API
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows
   .\venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy the environment variables:
   ```bash
   cp .env.example .env
   ```
5. Apply Alembic database migrations:
   ```bash
   alembic upgrade head
   ```
6. Start the development server:
   ```bash
   uvicorn app.main:app --reload
   ```
   FastAPI will start on http://localhost:8000.

#### 3. Start Frontend React App
1. Navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite server:
   ```bash
   npm run dev
   ```
   React will launch on http://localhost:5173.

---

## 🔌 API Documentation

### 🔒 Standard Response Envelope
All API responses follow a highly structured and reliable JSON payload structure:

**Success Response Example:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 12,
    "title": "Implement API Versioning",
    "description": "Ensure endpoints follow /api/v1 prefix",
    "status": "in_progress",
    "created_by": 2,
    "created_at": "2026-06-01T13:40:00Z",
    "updated_at": "2026-06-01T13:40:00Z",
    "is_deleted": false
  }
}
```

**Error Response Example:**
```json
{
  "success": false,
  "message": "Validation Error",
  "data": {
    "errors": [
      "body -> title: field required"
    ]
  }
}
```

### 📋 Main Endpoints

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/v1/auth/register` | Register a new user | Public |
| **POST** | `/api/v1/auth/login` | Authenticate user, returns Access/Refresh JWT tokens | Public |
| **POST** | `/api/v1/auth/refresh` | Refresh an expired access token using refresh token | Public |
| **POST** | `/api/v1/tasks` | Create a new task | Authenticated (User/Admin) |
| **GET** | `/api/v1/tasks` | Get paginated, searched & status filtered tasks | Authenticated (User/Admin) |
| **GET** | `/api/v1/tasks/{id}` | Retrieve details of a specific task | Authenticated (Owner/Admin) |
| **PUT** | `/api/v1/tasks/{id}` | Update title, description, or status | Authenticated (Owner/Admin) |
| **DELETE**| `/api/v1/tasks/{id}` | Soft delete a task | Authenticated (Owner/Admin) |
| **GET** | `/api/v1/users` | List all registered users | Authenticated (**Admin Only**) |

---

## 🧪 Postman Collection
We have provided a complete Postman collection named `postman_collection.json` in the root folder. 
Import this file into Postman to test all endpoints. It includes:
- Formatted request bodies.
- Pre-request and test scripts to automatically save the JWT tokens in your environment, allowing seamless subsequent requests.
