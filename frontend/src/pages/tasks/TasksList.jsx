import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, User, Clock } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import ConfirmModal from '../../components/ui/ConfirmModal';
import ErrorModal from '../../components/ui/ErrorModal';

const COLUMNS = [
  { id: 'PENDING', label: 'Pending', color: 'bg-yellow-500' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'bg-cyan-500' },
  { id: 'BLOCKED', label: 'Blocked', color: 'bg-red-500' },
  { id: 'COMPLETED', label: 'Completed', color: 'bg-green-500' }
];

const TasksList = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [errorModal, setErrorModal] = useState({ isOpen: false, title: '', message: '' });

  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ totalPages: 1, total: 0, limit: 50 });
  const [filters, setFilters] = useState({ search: '', priority: '', assignee: '' });
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/users');
        if (res.data.success) setUsers(res.data.data);
      } catch (err) {
        console.error('Failed to load users for filter', err);
      }
    };
    fetchUsers();
  }, []);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page,
        limit: meta.limit,
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.assignee && { assignee: filters.assignee }),
        ...(filters.search && { search: filters.search })
      });

      const response = await api.get(`/tasks?${queryParams.toString()}`);
      if (response.data.success) {
        setTasks(response.data.data);
        setMeta(response.data.meta);
      }
    } catch (err) {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, meta.limit, filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // --- DRAG AND DROP HANDLERS (STATUS UPDATE) ---
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.effectAllowed = 'move';
    
    const target = e.currentTarget;

    const dragGhost = target.cloneNode(true);
    dragGhost.style.position = 'absolute';
    dragGhost.style.top = '-9999px';
    dragGhost.style.left = '-9999px';
    dragGhost.style.width = `${target.offsetWidth}px`;
    dragGhost.style.opacity = '1';
    dragGhost.style.transform = 'none';
    dragGhost.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
    document.body.appendChild(dragGhost);

    e.dataTransfer.setDragImage(dragGhost, 20, 20);
    
    setTimeout(() => {
      document.body.removeChild(dragGhost);
      target.classList.add('opacity-30', 'border-dashed', 'scale-95');
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('opacity-30', 'border-dashed', 'scale-95');
  };

  const handleDragOver = (e) => {
    e.preventDefault(); 
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    const taskToUpdate = tasks.find((t) => t.id === taskId);
    if (!taskToUpdate || taskToUpdate.status === newStatus) return;

    setTasks((prev) => 
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      const payload = {
        title: taskToUpdate.title,
        description: taskToUpdate.description || '',
        status: newStatus,
        priority: taskToUpdate.priority,
        assigned_to: taskToUpdate.assigned_to || null,
        due_date: taskToUpdate.due_date ? taskToUpdate.due_date.split('T')[0] : null
      };
      await api.put(`/tasks/${taskId}`, payload);
    } catch (err) {
      fetchTasks(); 
      setErrorModal({
        isOpen: true,
        title: 'Update Failed',
        message: err.response?.data?.message || 'Failed to update task status.'
      });
    }
  };

  // --- INLINE PRIORITY UPDATE HANDLER ---
  const handlePriorityChange = async (taskId, newPriority) => {
    const taskToUpdate = tasks.find((t) => t.id === taskId);
    if (!taskToUpdate || taskToUpdate.priority === newPriority) return;

    // Optimistically update UI
    setTasks((prev) => 
      prev.map((t) => (t.id === taskId ? { ...t, priority: newPriority } : t))
    );

    try {
      const payload = {
        title: taskToUpdate.title,
        description: taskToUpdate.description || '',
        status: taskToUpdate.status,
        priority: newPriority,
        assigned_to: taskToUpdate.assigned_to || null,
        due_date: taskToUpdate.due_date ? taskToUpdate.due_date.split('T')[0] : null
      };
      await api.put(`/tasks/${taskId}`, payload);
    } catch (err) {
      fetchTasks(); // Revert on failure
      setErrorModal({
        isOpen: true,
        title: 'Update Failed',
        message: err.response?.data?.message || 'Failed to update task priority.'
      });
    }
  };

  // --- DELETE HANDLERS ---
  const confirmDelete = (task) => {
    setTaskToDelete(task);
    setDeleteModalOpen(true);
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await api.delete(`/tasks/${taskToDelete.id}`);
      setDeleteModalOpen(false);
      setTaskToDelete(null);
      fetchTasks();
    } catch (err) {
      setDeleteModalOpen(false);
      setErrorModal({
        isOpen: true,
        title: 'Delete Failed',
        message: err.response?.data?.message || 'Failed to delete task.'
      });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters((prev) => ({ ...prev, search: searchInput }));
  };

  const getPriorityColor = (priority) => {
    const colors = { 
      LOW: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300', 
      MEDIUM: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300', 
      HIGH: 'bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-300', 
      URGENT: 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300' 
    };
    return colors[priority] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <ConfirmModal 
        isOpen={deleteModalOpen}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteTask}
        onClose={() => setDeleteModalOpen(false)}
        variant="danger"
      />

      <ErrorModal
        isOpen={errorModal.isOpen}
        title={errorModal.title}
        message={errorModal.message}
        onClose={() => setErrorModal({ ...errorModal, isOpen: false })}
      />

      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Task Board</h1>
        <Button variant="primary" className="flex items-center gap-2" onClick={() => navigate('/tasks/new')}>
          <Plus className="h-4 w-4" /> Add Task
        </Button>
      </div>

      {error && <div className="p-3 bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-md">{error}</div>}

      <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex flex-wrap gap-3">
            <select 
              className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm p-2 border focus:ring-blue-500 cursor-pointer" 
              value={filters.priority} 
              onChange={(e) => { setPage(1); setFilters({...filters, priority: e.target.value}); }}
            >
              <option value="" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">All Priorities</option>
              <option value="LOW" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">Low</option>
              <option value="MEDIUM" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">Medium</option>
              <option value="HIGH" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">High</option>
              <option value="URGENT" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">Urgent</option>
            </select>

            <select 
              className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm p-2 border focus:ring-blue-500 cursor-pointer" 
              value={filters.assignee} 
              onChange={(e) => { setPage(1); setFilters({...filters, assignee: e.target.value}); }}
            >
              <option value="" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">All Assignees</option>
              <option value="unassigned" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id} className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">{u.name}</option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex relative w-full lg:w-72">
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="w-full pl-3 pr-10 py-2 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-md text-sm focus:ring-blue-500 placeholder-gray-400 dark:placeholder-gray-500" 
              value={searchInput} 
              onChange={(e) => setSearchInput(e.target.value)} 
            />
            <button type="submit" className="absolute right-2.5 top-2.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
              <Search className="h-4 w-4" />
            </button>
          </form>

        </div>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 min-w-max h-full items-start">
          {COLUMNS.map((col) => (
            <div 
              key={col.id} 
              className="w-80 flex flex-col bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl h-[calc(100vh-280px)] overflow-hidden"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
            >
              <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${col.color}`}></span>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">{col.label}</h3>
                </div>
                <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-bold px-2 py-1 rounded-full">
                  {tasks.filter(t => t.status === col.id).length}
                </span>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3 custom-scrollbar">
                {loading ? (
                   <p className="text-center text-sm text-gray-400 mt-4">Loading...</p>
                ) : (
                  tasks.filter(t => t.status === col.id).map(task => (
                    <div 
                      key={task.id} 
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onDragEnd={handleDragEnd}
                      className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 cursor-grab active:cursor-grabbing hover:shadow-md transition-all group relative"
                    >
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                        <button onClick={() => navigate(`/tasks/edit/${task.id}`)} className="text-gray-400 hover:text-blue-500 cursor-pointer" title="Edit">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => confirmDelete(task)} className="text-gray-400 hover:text-red-500 cursor-pointer" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mb-2 pr-12">
                        {/* Interactive Select replacing the static span */}
                        <select
                          value={task.priority}
                          onChange={(e) => handlePriorityChange(task.id, e.target.value)}
                          className={`appearance-none px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded cursor-pointer outline-none border-none transition-colors text-center ${getPriorityColor(task.priority)}`}
                          title="Change Priority"
                        >
                          <option value="LOW" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium">LOW</option>
                          <option value="MEDIUM" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium">MEDIUM</option>
                          <option value="HIGH" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium">HIGH</option>
                          <option value="URGENT" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium">URGENT</option>
                        </select>
                      </div>
                      
                      <h4 
                        onClick={() => navigate(`/tasks/edit/${task.id}`)}
                        className="font-medium text-gray-900 dark:text-gray-100 mb-2 leading-tight cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        {task.title}
                      </h4>
                      
                      <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700 pt-3">
                        <div className="flex items-center gap-1.5" title="Due Date">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{task.due_date ? new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No date'}</span>
                        </div>
                        
                        <div className="flex items-center gap-1.5" title={`Assigned to ${task.assignee_name || 'Unassigned'}`}>
                          <User className="h-3.5 w-3.5" />
                          <span className="truncate max-w-[90px]">
                            {task.assignee_name || 'Unassigned'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
                {tasks.filter(t => t.status === col.id).length === 0 && !loading && (
                  <div className="h-full min-h-[100px] border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TasksList;