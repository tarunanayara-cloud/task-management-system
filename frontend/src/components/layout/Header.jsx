import { Menu, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext'; // <-- Import useTheme

const Header = ({ onToggleSidebar }) => {
  const { logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme(); // <-- Destructure theme state

  return (
    <header className="h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between px-4 z-10 transition-colors">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none cursor-pointer"
        >
          <Menu className="h-6 w-6" />
        </button>
        <span className="font-semibold text-gray-800 dark:text-white text-lg">TaskAdmin</span>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle Button */}
        <button 
          onClick={toggleDarkMode}
          className="text-gray-500 dark:text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400 p-2 rounded-full transition-colors cursor-pointer"
          title="Toggle Dark Mode"
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-700 mx-1"></div>

        <button 
          onClick={logout} 
          className="text-gray-500 dark:text-gray-400 hover:text-red-600 flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer bg-transparent border-none"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Header;