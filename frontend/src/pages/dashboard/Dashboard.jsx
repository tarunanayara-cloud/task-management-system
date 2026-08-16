import { useState, useEffect } from 'react';
import { 
  ListTodo, 
  Clock, 
  PlayCircle, 
  CheckCircle, 
  AlertOctagon, 
  User 
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0,
    myTasks: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/dashboard');
        if (response.data.success) {
          setMetrics(response.data.data);
        }
      } catch (err) {
        setError('Failed to load dashboard metrics.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="p-6 text-gray-500 dark:text-gray-400 font-medium">Loading dashboard...</div>;
  }
  
  if (error) {
    return <div className="p-6 text-red-500 dark:text-red-400">{error}</div>;
  }

  // Reusable Stat Card Component for the Grid
  const StatCard = ({ title, value, icon: Icon, colorClass, bgColorClass }) => (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-4 flex items-center transition-transform hover:-translate-y-1">
      <div className={`p-3 rounded-md ${bgColorClass} ${colorClass} flex-shrink-0`}>
        <Icon className="h-8 w-8" />
      </div>
      <div className="ml-4 flex-1">
        <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</h3>
        <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400">Welcome back, {user?.name}. Here is your team's overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Total Tasks" 
          value={metrics.total} 
          icon={ListTodo} 
          colorClass="text-blue-600 dark:text-blue-400" 
          bgColorClass="bg-blue-100 dark:bg-blue-950/60" 
        />
        <StatCard 
          title="Pending" 
          value={metrics.pending} 
          icon={Clock} 
          colorClass="text-yellow-600 dark:text-yellow-400" 
          bgColorClass="bg-yellow-100 dark:bg-yellow-950/60" 
        />
        <StatCard 
          title="In Progress" 
          value={metrics.inProgress} 
          icon={PlayCircle} 
          colorClass="text-cyan-600 dark:text-cyan-400" 
          bgColorClass="bg-cyan-100 dark:bg-cyan-950/60" 
        />
        <StatCard 
          title="Completed" 
          value={metrics.completed} 
          icon={CheckCircle} 
          colorClass="text-green-600 dark:text-green-400" 
          bgColorClass="bg-green-100 dark:bg-green-950/60" 
        />
        <StatCard 
          title="Overdue Tasks" 
          value={metrics.overdue} 
          icon={AlertOctagon} 
          colorClass="text-red-600 dark:text-red-400" 
          bgColorClass="bg-red-100 dark:bg-red-950/60" 
        />
        <StatCard 
          title="Assigned to Me" 
          value={metrics.myTasks} 
          icon={User} 
          colorClass="text-purple-600 dark:text-purple-400" 
          bgColorClass="bg-purple-100 dark:bg-purple-950/60" 
        />
      </div>
    </div>
  );
};

export default Dashboard;