import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, User, Mail, Lock, Shield } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import api from '../../services/api';

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'MEMBER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const roleOptions = [
    { value: 'MEMBER', label: 'Member' },
    { value: 'ADMIN', label: 'Admin' }
  ];

  useEffect(() => {
    if (isEditing) {
      const fetchUser = async () => {
        try {
          const res = await api.get(`/users/${id}`);
          if (res.data.success) {
            setFormData({
              name: res.data.data.name,
              email: res.data.data.email,
              password: '', // Leave password blank on edit unless changing
              role: res.data.data.role
            });
          }
        } catch (err) {
          setError('Failed to load user details');
        }
      };
      fetchUser();
    }
  }, [id, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEditing) {
        // Omit password if left blank during edit
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        await api.put(`/users/${id}`, payload);
      } else {
        await api.post('/users', formData);
      }
      navigate('/team');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/team')} 
            className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <User className="h-6 w-6 text-blue-500" />
            {isEditing ? 'Edit Team Member' : 'Add New Team Member'}
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/team')}>
            Cancel
          </Button>
          <Button type="button" variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : (isEditing ? 'Update Member' : 'Create Member')}
          </Button>
        </div>
      </div>

      {/* Form Container Card */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 sm:p-8">
        {error && (
          <div className="mb-6 text-sm text-red-600 dark:text-red-300 bg-red-100 dark:bg-red-950 p-4 rounded-md border border-red-200 dark:border-red-900 shadow-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-4">
            <div className="relative">
              <Input 
                label="Full Name" 
                type="text" 
                required 
                value={formData.name} 
                placeholder="e.g., Jane Doe"
                onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
              />
            </div>

            <div className="relative">
              <Input 
                label="Email Address" 
                type="email" 
                required 
                value={formData.email} 
                placeholder="e.g., jane@company.com"
                onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
              />
            </div>

            <div className="relative">
              <Input 
                label={isEditing ? 'New Password (leave blank to keep current)' : 'Password'} 
                type="password" 
                required={!isEditing}
                value={formData.password} 
                placeholder="••••••••"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
              />
            </div>

            <div>
              <Select 
                id="role"
                label="System Role"
                options={roleOptions}
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              />
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default UserForm;