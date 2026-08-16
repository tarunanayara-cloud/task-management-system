import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const GuardRoute = ({ type = 'protected', requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500 font-medium text-lg">Loading...</div>
      </div>
    );
  }

  // If protected and not logged in -> login
  if (type === 'protected' && !user) {
    return <Navigate to="/login" replace />;
  }

  // If auth route and already logged in -> dashboard
  if (type === 'auth' && user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Role check
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default GuardRoute;