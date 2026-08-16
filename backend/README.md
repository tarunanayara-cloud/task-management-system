# Backend - Task Management & Activity Tracking API

A Node.js and Express REST API built with PostgreSQL for managing tasks, user profiles/assignments, role-based access control (RBAC), automated activity history logs, and comments.

---

## 🚀 Tech Stack
* **Runtime:** Node.js & Express.js
* **Database:** PostgreSQL
* **Migrations:** `node-pg-migrate`
* **Architecture:** Controller → Service → Repository Pattern
* **Security & Access:** Role-Based Access Control (RBAC) middleware for protecting routes based on user roles (e.g., Admin, Member).

---

## ⚙️ Setup & Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
2. Install dependencies:
    npm install
3. Create a .env file in the root of the backend folder:
    PORT=5000
    DATABASE_URL=postgres://your_db_user:your_db_password@localhost:5432/your_database_name

---

## Database Setup & Migrations
1. Create your PostgreSQL database:
   CREATE DATABASE your_database_name;
2. Run database migrations to create required tables (tasks, users, task_activities, comments)
   npm run migrate up
3. Run database seeders (to populate initial users and test data)
   npm run seed

---

## How to Run
1. Development Mode (with auto-restart via nodemon)
   npm run dev (The server will run on http://localhost:5000)
2. Production Mode
   npm start

---

## Role-Based Access Control (RBAC)
The API includes role-based middleware to restrict sensitive operations. User management and profile routes implement role checks, while task deletion permissions remain configurable/untested.

---

## Auth
1. POST /api/auth/register — Register a new user account.
2. POST /api/auth/login — Authenticate user and return session/token.
3. POST /api/auth/logout — Invalidate user session/token.

---

### Dashboard
1. GET /api/dashboard — Retrieve summary statistics and metrics (e.g., total tasks, status breakdowns, priority counts) for the main dashboard view.

---

## 📖 API Endpoints
**Tasks**
1. GET /api/tasks — Get all tasks (supports query filters for status, priority, assignee, search, sortBy, sortOrder, page, and limit).
2. GET /api/tasks/:id — Get a single task by ID.
3. POST /api/tasks — Create a new task.
4. PUT /api/tasks/:id — Update a task (automatically records detailed audit logs).
5. DELETE /api/tasks/:id — Delete a task

---

## Activity History
    GET /api/tasks/:id/activities — Get chronological activity logs for a task.

---

## Comments
1. GET /api/tasks/:id/comments — Get comments for a task.
2. POST /api/tasks/:id/comments — Add a comment.
3. DELETE /api/tasks/:id/comments/:commentId — Delete a comment.

---

## Users
1. GET /api/users — Get all users (used for task assignment dropdowns).
2. GET /api/users/:id — Get a specific user profile by ID.
3. POST /api/users — Create a new user.
4. PUT /api/users/:id — Update user details.
5. DELETE /api/users/:id — Delete a user.

---

### External API
1. GET /api/external/users — Description of external endpoint/integration route.