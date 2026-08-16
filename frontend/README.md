# Frontend - Task Management & Activity Tracking Client

A modern, responsive React single-page application built with Vite and Tailwind CSS for managing tasks, tracking live activity audit timelines, collaborating via comments, monitoring performance metrics, and managing users with role-based access control

---

## 🚀 Tech Stack
* **Framework:** React (Vite)
* **Routing:** React Router DOM
* **Styling:** Tailwind CSS
* **Icons:** Lucide React
* **HTTP Client:** Axios

---

## ⚙️ Setup & Installation
1. Navigate to the frontend directory:
   ```bash
   cd frontend
2. Install dependencies:
    npm install

---

## How to Run
1. Development Mode (with hot-reloading)
   npm run dev
2. Production Build
   npm run build

---

## Key Features & Views
**Authentication Pages**
Clean and secure Login and Register views allowing users to authenticate, establish sessions, and access role-based features.

**Dashboard & Analytics**
Overview metrics, summary statistics, and quick insights into task statuses and priorities.

**Task Management (Kanban & List Views)**
1. Create, view, update, and filter tasks by status, priority, assignee, and keyword search.
2. Timezone-safe date picker ensuring deadlines (due_date) stay locked to exact calendar days.

**Activity History Audit Timeline**
Chronological visual history timeline tracking all updates (status shifts, priority adjustments, title/assignee changes) mapped to specific users.

**Comments & Collaboration**
Interactive comment sections allowing users to post, read, and delete notes directly on tasks.

**User Management & RBAC**
Role-based views and actions allowing authorized users to add, edit, and delete user accounts/profiles alongside handling task assignments.