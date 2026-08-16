import { Outlet } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      {/* Brand Logo Area */}
      <div className="mb-6 flex items-center gap-2 text-3xl font-bold text-gray-800">
        <LayoutDashboard className="h-8 w-8 text-blue-600" />
        <span>Task<span className="font-light">Admin</span></span>
      </div>

      {/* Auth Card (AdminLTE style with top blue border) */}
      <div className="w-full max-w-md bg-white rounded-md shadow-md border-t-4 border-blue-600">
        <div className="p-6">
          <Outlet /> 
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;