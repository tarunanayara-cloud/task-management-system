import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Users, Globe } from 'lucide-react'; // <-- Added Globe
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const { user } = useAuth();

  // Helper to extract initials for the avatar (e.g., "John Doe" -> "JD")
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Directory', path: '/external-contacts', icon: Globe }, // <-- Added External API Link
  ];

  // Only add Users link if user is ADMIN
  if (user?.role === 'ADMIN') {
    navItems.push({ name: 'Users', path: '/team', icon: Users });
  }

  return (
    <aside 
      className={`bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 flex flex-col h-full shadow-lg z-25 transition-all duration-300 ease-in-out border-r border-gray-200 dark:border-gray-800 ${
        isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full overflow-hidden'
      }`}
    >
      <Link to="/dashboard" className="h-14 flex items-center px-4 border-b border-gray-200 dark:border-gray-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap">
        <LayoutDashboard className="mr-2 h-6 w-6 text-blue-600 shrink-0" />
        <span className="font-semibold text-xl text-gray-900 dark:text-white">TaskAdmin</span>
      </Link>

      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3 whitespace-nowrap">
        <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shrink-0">
          {getInitials(user?.name)}
        </div>
        <div className="text-sm overflow-hidden">
          <p className="text-gray-900 dark:text-white font-medium truncate">{user?.name || 'User'}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-green-500 block shrink-0"></span> 
            <span className="truncate">{user?.role || 'MEMBER'}</span>
          </p>
        </div>
      </div>

      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto whitespace-nowrap">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-2">Menu</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;