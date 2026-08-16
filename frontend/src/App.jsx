import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthLayout from './components/layout/AuthLayout';
import AdminLayout from './components/layout/AdminLayout';
import GuardRoute from './components/layout/GuardRoute'; // <-- Single guard file

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import TasksList from './pages/tasks/TasksList';
import TaskForm from './pages/tasks/TaskForm';
import UsersList from './pages/users/UsersList';
import UserForm from './pages/users/UserForm';
import ExternalUsersList from './pages/users/ExternalUsersList';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* 1. PUBLIC/GUEST ROUTES (Blocked if already logged in) */}
          <Route element={<GuardRoute type="auth" />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
          </Route>

          {/* 2. PROTECTED ROUTES (Requires Login) */}
          <Route element={<GuardRoute type="protected" />}>
            <Route element={<AdminLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tasks" element={<TasksList />} /> 
              <Route path="/tasks/new" element={<TaskForm />} />
              <Route path="/tasks/edit/:id" element={<TaskForm />} />
            </Route>
          </Route>

          {/* PROTECTED ADMIN-ONLY ROUTES */}
          <Route element={<GuardRoute type="protected" requiredRole="ADMIN" />}>
            <Route element={<AdminLayout />}>
              <Route path="/team" element={<UsersList />} /> 
              <Route path="/team/new" element={<UserForm />} />
              <Route path="/team/edit/:id" element={<UserForm />} />
              <Route path="/external-contacts" element={<ExternalUsersList />} />
            </Route>
          </Route>

          {/* 3. DEFAULT REDIRECT */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;