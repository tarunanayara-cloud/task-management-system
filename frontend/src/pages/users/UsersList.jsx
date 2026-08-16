import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, UserCheck, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import ConfirmModal from '../../components/ui/ConfirmModal';

const UsersList = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  
  // Pagination, filtering, sorting state
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ totalPages: 1, total: 0, limit: 10 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sort, setSort] = useState({ sortBy: 'created_at', sortOrder: 'DESC' });

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page,
        limit: meta.limit,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder,
        ...(search && { search }),
        ...(roleFilter && { role: roleFilter })
      });

      const res = await api.get(`/users?${queryParams.toString()}`);
      if (res.data.success) {
        setUsers(res.data.data);
        setMeta(res.data.meta);
      }
    } catch (err) {
      setError('Failed to load team members');
    } finally {
      setLoading(false);
    }
  }, [page, meta.limit, search, roleFilter, sort]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const confirmDelete = (user) => {
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      await api.delete(`/users/${userToDelete.id}`);
      setDeleteModalOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleSort = (column) => {
    setSort((prev) => ({
      sortBy: column,
      sortOrder: prev.sortBy === column && prev.sortOrder === 'ASC' ? 'DESC' : 'ASC'
    }));
  };

  const getRoleBadge = (role) => {
    return role === 'ADMIN' 
      ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-400' 
      : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400';
  };

  return (
    <div className="flex flex-col space-y-4">
      <ConfirmModal 
        isOpen={deleteModalOpen}
        title="Delete Team Member"
        message={`Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteUser}
        onClose={() => setDeleteModalOpen(false)}
        variant="danger"
      />

      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Users Management</h1>
        <Button variant="primary" className="flex items-center gap-2" onClick={() => navigate('/team/new')}>
          <Plus className="h-4 w-4" /> Add User
        </Button>
      </div>

      {error && <div className="p-3 bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-md">{error}</div>}

      {/* Filters & Search Bar */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row justify-between gap-4">
        <select 
          className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm p-2 border focus:ring-blue-500"
          value={roleFilter}
          onChange={(e) => { setPage(1); setRoleFilter(e.target.value); }}
        >
          <option value="" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">All Roles</option>
          <option value="ADMIN" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">Admin</option>
          <option value="MEMBER" className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">Member</option>
        </select>

        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="w-full pl-3 pr-10 py-2 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-md text-sm focus:ring-blue-500 placeholder-gray-400 dark:placeholder-gray-500" 
            value={searchInput} 
            onChange={(e) => setSearchInput(e.target.value)} 
          />
          <button type="submit" className="absolute right-3 top-2.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800 text-sm">
            <thead className="bg-gray-50 dark:bg-gray-950">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">Name <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => handleSort('email')}>
                  <div className="flex items-center gap-1">Email <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => handleSort('role')}>
                  <div className="flex items-center gap-1">Role <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer" onClick={() => handleSort('created_at')}>
                  <div className="flex items-center gap-1">Joined At <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="px-6 py-3 text-right font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">Loading users...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">No users found.</td></tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-blue-500 dark:text-blue-400" />
                      {user.name}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadge(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-xs">
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-3">
                      <button onClick={() => navigate(`/team/edit/${user.id}`)} className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300" title="Edit">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => confirmDelete(user)} className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300" title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-gray-50 dark:bg-gray-950 px-6 py-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Showing page <span className="font-medium">{meta.page}</span> of <span className="font-medium">{meta.totalPages || 1}</span> ({meta.total} total users)
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" className="px-3 py-1" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="secondary" className="px-3 py-1" disabled={page >= meta.totalPages || meta.totalPages === 0} onClick={() => setPage(p => p + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default UsersList;