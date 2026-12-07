import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, RefreshCw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../services/userService';
import UserTable from '../components/UserTable';
import Modal from '../components/Modal';
import UserForm from '../components/UserForm';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await userService.getAll();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      return (
        String(u.id).includes(q) ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    });
  }, [users, query]);

  const openCreate = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingUser(null);
  };

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editingUser) {
        await userService.update(editingUser.id, payload);
        toast.success('User updated successfully.');
      } else {
        await userService.create(payload);
        toast.success('User created successfully.');
      }
      closeForm();
      await loadUsers(true);
    } catch (err) {
      toast.error(err.message || 'Failed to save user.');
    } finally {
      setSaving(false);
    }
  };

  const askDelete = (user) => {
    setUserToDelete(user);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await userService.remove(userToDelete.id);
      toast.success('User deleted successfully.');
      setConfirmOpen(false);
      setUserToDelete(null);
      await loadUsers(true);
    } catch (err) {
      toast.error(err.message || 'Failed to delete user.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
          <p className="mt-1 text-sm text-slate-500">Manage users and their information. View a user to see their enrolled courses.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => loadUsers(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add User
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, or ID..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-700">{filteredUsers.length}</span> of{' '}
            <span className="font-semibold text-slate-700">{users.length}</span> users
          </p>
        </div>
      </div>

      <UserTable
        users={filteredUsers}
        loading={loading}
        onView={(user) => navigate(`/users/${user.id}`)}
        onEdit={openEdit}
        onDelete={askDelete}
      />

      <Modal
        open={formOpen}
        title={editingUser ? 'Edit User' : 'Add New User'}
        subtitle={editingUser ? 'Update the user details below.' : 'Fill in the details to create a new user.'}
        onClose={closeForm}
      >
        <UserForm
          initialValues={editingUser}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          submitting={saving}
          submitLabel={editingUser ? 'Update User' : 'Create User'}
        />
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete user"
        message={
          userToDelete
            ? `Are you sure you want to delete "${userToDelete.name}"? This will also remove their enrolled courses. This action cannot be undone.`
            : 'Are you sure you want to delete this user?'
        }
        confirmLabel="Delete User"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => {
          if (deleting) return;
          setConfirmOpen(false);
          setUserToDelete(null);
        }}
      />
    </div>
  );
}
