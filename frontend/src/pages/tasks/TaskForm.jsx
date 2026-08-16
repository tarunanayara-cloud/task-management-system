import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckSquare, AlignLeft, MessageSquare, LayoutList } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import api from '../../services/api';
import DatePickerInput from '../../components/ui/DatePickerInput';
import TaskActivityTimeline from '../../components/layout/TaskActivityTimeline';

const TaskForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  // Task Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'PENDING',
    priority: 'MEDIUM',
    assigned_to: '',
    due_date: ''
  });
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');

  // Comments & Activity State
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [activities, setActivities] = useState([]);

  const statusOptions = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'BLOCKED', label: 'Blocked' }
  ];

  const priorityOptions = [
    { value: 'LOW', label: 'Low' },
    { value: 'MEDIUM', label: 'Medium' },
    { value: 'HIGH', label: 'High' },
    { value: 'URGENT', label: 'Urgent' }
  ];

  // Timezone-safe local date extractor
  const formatLocalDateString = (dateVal) => {
    if (!dateVal) return '';
    if (typeof dateVal === 'string') {
      return dateVal.substring(0, 10);
    }
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersRes = await api.get('/users');
        const userList = usersRes.data.data || [];
        
        setUsers([
          { value: '', label: 'Unassigned' },
          ...userList.map(u => ({ value: u.id, label: `${u.name} (${u.role})` }))
        ]);

        if (isEditing) {
          const [taskRes, commentsRes, activityRes] = await Promise.all([
            api.get(`/tasks/${id}`),
            api.get(`/tasks/${id}/comments`),
            api.get(`/tasks/${id}/activities`).catch(() => ({ data: { success: false, data: [] } }))
          ]);

          if (taskRes.data.success) {
            const task = taskRes.data.data;
            setFormData({
              title: task.title || '',
              description: task.description || '',
              status: task.status || 'PENDING',
              priority: task.priority || 'MEDIUM',
              assigned_to: task.assigned_to || '',
              due_date: formatLocalDateString(task.due_date)
            });
          }

          if (commentsRes.data.success) {
            setComments(commentsRes.data.data);
          }

          if (activityRes.data.success) {
            setActivities(activityRes.data.data);
          }
        }
      } catch (err) {
        setError('Failed to load form data.');
      } finally {
        setInitialLoading(false);
      }
    };

    fetchData();
  }, [id, isEditing]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    
    // Prevent duplicate firing if already submitting
    if (loading) return;

    if (!formData.title.trim()) {
      return setError('Task Title is required.');
    }

    // Frontend validation ensuring due date is provided
    if (!formData.due_date || !formData.due_date.trim()) {
      return setError('Due Date is required.');
    }

    setLoading(true);
    setError('');

    // Extract current logged-in user profile from localStorage if saved there
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

    const payload = {
      ...formData,
      assigned_to: formData.assigned_to === '' ? null : formData.assigned_to,
      userId: currentUser.id || currentUser._id || null 
    };

    try {
      if (isEditing) {
        await api.put(`/tasks/${id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      navigate('/tasks');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Something went wrong');
      setLoading(false);
    }
  };

  // --- Comments Handlers ---
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    try {
      setCommentLoading(true);
      const res = await api.post(`/tasks/${id}/comments`, { comment: newComment });
      if (res.data.success) {
        setComments([...comments, res.data.data]);
        setNewComment('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/tasks/${id}/comments/${commentId}`);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  if (initialLoading) {
    return <div className="p-6 text-gray-500 dark:text-gray-400">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto pb-12">
      
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => navigate('/tasks')} 
            className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-blue-500" />
            {isEditing ? 'Task Details' : 'Create New Task'}
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/tasks')}>
            Cancel
          </Button>
          <Button type="button" variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 text-sm text-red-600 dark:text-red-300 bg-red-100 dark:bg-red-950 p-4 rounded-md border border-red-200 dark:border-red-900 flex items-center shadow-sm">
          {error}
        </div>
      )}

      {/* Two-Column Kanban Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN (Main Content, Comments & Activity History) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Content Card */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <Input 
                  id="title" 
                  label="Task Title" 
                  name="title" 
                  required 
                  value={formData.title} 
                  onChange={handleChange} 
                  placeholder="e.g., Fix login authentication bug" 
                />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlignLeft className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                </div>
                <Textarea 
                  id="description" 
                  name="description" 
                  rows="8" 
                  value={formData.description} 
                  onChange={handleChange} 
                  placeholder="Add a more detailed description..." 
                />
              </div>
            </div>
          </div>

          {/* Comments Section Card */}
          {isEditing && (
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-6">
                <MessageSquare className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Activity & Comments</h3>
              </div>

              <div className="space-y-4 mb-6">
                {comments.length === 0 ? (
                  <div className="text-center py-6 bg-gray-50 dark:bg-gray-800/30 rounded-lg border border-dashed border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">No comments yet. Start the conversation below.</p>
                  </div>
                ) : (
                  comments.map((item) => (
                    <div key={item.id} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800 flex justify-between items-start transition-colors">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{item.user_name}</span>
                          <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">{item.user_role}</span>
                          <span className="text-xs text-gray-400 dark:text-gray-500">• {new Date(item.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{item.comment}</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => handleDeleteComment(item.id)}
                        className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 text-xs font-medium cursor-pointer transition-colors px-2 py-1"
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex gap-3">
                <div className="flex-1">
                  <input 
                    type="text" 
                    placeholder="Write a comment or note..." 
                    value={newComment} 
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-lg text-sm px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow placeholder-gray-400"
                  />
                </div>
                <Button type="submit" variant="primary" disabled={commentLoading || !newComment.trim()}>
                  {commentLoading ? 'Posting...' : 'Post'}
                </Button>
              </form>
            </div>
          )}

          {/* Activity History Timeline */}
          {isEditing && <TaskActivityTimeline activities={activities} />}
        </div>

        {/* RIGHT COLUMN (Properties Sidebar) */}
        <div className="space-y-6">
          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-800 p-6 sticky top-6">
            
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-gray-200 dark:border-gray-800">
              <LayoutList className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Properties</h3>
            </div>
            
            <div className="space-y-5">
              <Select 
                id="status" 
                label="Status" 
                name="status" 
                options={statusOptions} 
                value={formData.status} 
                onChange={handleChange} 
              />
              
              <Select 
                id="priority" 
                label="Priority" 
                name="priority" 
                options={priorityOptions} 
                value={formData.priority} 
                onChange={handleChange} 
              />

              <Select 
                id="assigned_to" 
                label="Assignee" 
                name="assigned_to" 
                options={users} 
                value={formData.assigned_to} 
                onChange={handleChange} 
              />

              <DatePickerInput 
                id="due_date" 
                label="Due Date" 
                name="due_date" 
                required
                value={formData.due_date} 
                onChange={handleChange} 
              />
            </div>
            
          </div>
        </div>

      </div>
    </div>
  );
};

export default TaskForm;