import { useState, useEffect, useCallback } from 'react';
import { Search, Globe, Mail, Phone, Building, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';

const ExternalUsersList = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pagination & Search & Sort State
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ totalPages: 1, total: 0, limit: 5 }); // Limit 5 so pagination is visible on small external dataset
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sort, setSort] = useState({ sortBy: 'name', sortOrder: 'ASC' });

  const fetchExternalContacts = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        page,
        limit: meta.limit,
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder,
        ...(search && { search }),
      });

      const response = await api.get(`/external/users?${queryParams.toString()}`);
      if (response.data.success) {
        setContacts(response.data.data);
        setMeta(response.data.meta);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load external contacts');
    } finally {
      setLoading(false);
    }
  }, [page, meta.limit, search, sort]);

  useEffect(() => {
    fetchExternalContacts();
  }, [fetchExternalContacts]);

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

  return (
    <div className="flex flex-col space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">External Contacts</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Directory of external contractors fetched from a 3rd-party API.</p>
      </div>

      {error && (
        <div className="p-3 bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-md border border-red-200 dark:border-red-900">
          {error}
        </div>
      )}

      {/* Toolbar: Search */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 flex justify-end">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
          <input 
            type="text" 
            placeholder="Search name, email, or company..." 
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
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">Name <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => handleSort('company')}>
                  <div className="flex items-center gap-1">Company <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={() => handleSort('email')}>
                  <div className="flex items-center gap-1">Email <ArrowUpDown className="h-3 w-3" /></div>
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Contact Info
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              {loading ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">Loading external contacts...</td></tr>
              ) : contacts.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No contacts found matching your search.</td></tr>
              ) : (
                contacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">{contact.name}</td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-gray-400" />
                        {contact.company}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <a href={`mailto:${contact.email}`} className="hover:text-blue-600 dark:hover:text-blue-400">{contact.email}</a>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300 space-y-1">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        {contact.phone}
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-gray-400" />
                        <a href={`https://${contact.website}`} target="_blank" rel="noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400">{contact.website}</a>
                      </div>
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
            Showing page <span className="font-medium">{meta.page}</span> of <span className="font-medium">{meta.totalPages || 1}</span> ({meta.total} total contacts)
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

export default ExternalUsersList;