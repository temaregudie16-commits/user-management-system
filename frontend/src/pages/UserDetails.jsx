import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Mail, User as UserIcon, BookOpen, Plus, Pencil, RefreshCw, Calendar, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../services/userService';
import { courseService } from '../services/courseService';
import CourseTable from '../components/CourseTable';
import Modal from '../components/Modal';
import CourseForm from '../components/CourseForm';
import UserForm from '../components/UserForm';
import ConfirmDialog from '../components/ConfirmDialog';

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const userId = Number(id);

  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // Course form state
  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [savingCourse, setSavingCourse] = useState(false);

  // User edit state
  const [userFormOpen, setUserFormOpen] = useState(false);
  const [savingUser, setSavingUser] = useState(false);

  // Delete state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(false);

  const [confirmUserDeleteOpen, setConfirmUserDeleteOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);

  const loadUser = useCallback(async () => {
    const data = await userService.getById(userId);
    setUser(data);
    return data;
  }, [userId]);

  const loadCourses = useCallback(async () => {
    // This endpoint returns ONLY courses belonging to this user (by userId).
    const data = await courseService.getByUserId(userId);
    setCourses(Array.isArray(data) ? data : []);
    return data;
  }, [userId]);

  const loadAll = useCallback(async (showRefresh = false) => {
    if (!Number.isFinite(userId) || userId <= 0) {
      setNotFound(true);
      setLoadingUser(false);
      setLoadingCourses(false);
      return;
    }
    if (showRefresh) setRefreshing(true);
    else {
      setLoadingUser(true);
      setLoadingCourses(true);
    }
    setNotFound(false);
    try {
      // Load user first so we can show a proper 404 if the user doesn't exist.
      await loadUser();
      await loadCourses();
    } catch (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        toast.error(err.message || 'Failed to load user details.');
      }
    } finally {
      setLoadingUser(false);
      setLoadingCourses(false);
      setRefreshing(false);
    }
  }, [userId, loadUser, loadCourses]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Support deep links like /users/1?edit=1 or /users/1?delete=1
  useEffect(() => {
    if (!user) return;
    const wantsEdit = searchParams.get('edit') === '1';
    const wantsDelete = searchParams.get('delete') === '1';
    if (wantsEdit) setUserFormOpen(true);
    if (wantsDelete) setConfirmUserDeleteOpen(true);
    if (wantsEdit || wantsDelete) {
      searchParams.delete('edit');
      searchParams.delete('delete');
      setSearchParams(searchParams, { replace: true });
    }
  }, [user, searchParams, setSearchParams]);

  const openAddCourse = () => {
    setEditingCourse(null);
    setCourseFormOpen(true);
  };

  const openEditCourse = (course) => {
    setEditingCourse(course);
    setCourseFormOpen(true);
  };

  const closeCourseForm = () => {
    if (savingCourse) return;
    setCourseFormOpen(false);
    setEditingCourse(null);
  };

  const handleCourseSubmit = async (payload) => {
    setSavingCourse(true);
    try {
      if (editingCourse) {
        await courseService.update(editingCourse.id, payload);
        toast.success('Course updated successfully.');
      } else {
        await courseService.createForUser(userId, payload);
        toast.success('Course added successfully.');
      }
      closeCourseForm();
      await Promise.all([loadCourses(), loadUser()]); // refresh count
    } catch (err) {
      toast.error(err.message || 'Failed to save course.');
    } finally {
      setSavingCourse(false);
    }
  };

  const askDeleteCourse = (course) => {
    setCourseToDelete(course);
    setConfirmOpen(true);
  };

  const confirmDeleteCourse = async () => {
    if (!courseToDelete) return;
    setDeletingCourse(true);
    try {
      await courseService.remove(courseToDelete.id);
      toast.success('Course deleted successfully.');
      setConfirmOpen(false);
      setCourseToDelete(null);
      await Promise.all([loadCourses(), loadUser()]);
    } catch (err) {
      toast.error(err.message || 'Failed to delete course.');
    } finally {
      setDeletingCourse(false);
    }
  };

  const handleUserUpdate = async (payload) => {
    setSavingUser(true);
    try {
      const updated = await userService.update(userId, payload);
      setUser((prev) => ({ ...prev, ...updated }));
      toast.success('User updated successfully.');
      setUserFormOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to update user.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleDeleteUser = async () => {
    setDeletingUser(true);
    try {
      await userService.remove(userId);
      toast.success('User deleted successfully.');
      navigate('/users');
    } catch (err) {
      toast.error(err.message || 'Failed to delete user.');
      setDeletingUser(false);
      setConfirmUserDeleteOpen(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString();
  };

  if (notFound) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('/users')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Back to Users
        </button>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-500">
            <UserIcon size={26} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">User not found</h2>
          <p className="mt-1 text-sm text-slate-500">The user you are looking for doesn&apos;t exist or may have been deleted.</p>
          <button
            onClick={() => navigate('/users')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Go to Users
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          onClick={() => navigate('/users')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 w-fit"
        >
          <ArrowLeft size={16} /> Back to Users
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => loadAll(true)}
            disabled={loadingUser || loadingCourses || refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* User profile card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-6 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-white text-2xl font-bold backdrop-blur-sm ring-1 ring-white/30">
                {loadingUser ? '…' : (user?.name?.charAt(0)?.toUpperCase() || 'U')}
              </div>
              <div className="text-white">
                <p className="text-blue-100 text-sm font-medium">User Profile</p>
                <h2 className="text-2xl font-bold tracking-tight">
                  {loadingUser ? <span className="inline-block h-7 w-40 animate-pulse rounded bg-white/20" /> : user?.name}
                </h2>
                <p className="text-blue-100 text-sm mt-0.5">
                  {loadingUser ? 'Loading...' : user?.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setUserFormOpen(true)}
                disabled={loadingUser || !user}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/90 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 border border-emerald-300/30 disabled:opacity-50 shadow-sm"
              >
                <Pencil size={16} />
                Edit User
              </button>
              <button
                onClick={() => setConfirmUserDeleteOpen(true)}
                disabled={loadingUser || !user}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-500/90 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 border border-rose-300/30 disabled:opacity-50 shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 sm:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Hash size={18} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">User ID</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{loadingUser ? '—' : `#${user?.id}`}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <UserIcon size={18} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Full Name</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{loadingUser ? '—' : user?.name}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Mail size={18} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Email</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 break-all">{loadingUser ? '—' : user?.email}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Calendar size={18} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Created</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{loadingUser ? '—' : formatDate(user?.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Courses section */}
      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BookOpen size={20} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Enrolled Courses</h3>
              <p className="text-sm text-slate-500">
                Courses assigned to {user?.name || 'this user'}.{' '}
                <span className="font-medium text-slate-700">{courses.length}</span> total.
              </p>
            </div>
          </div>
          <button
            onClick={openAddCourse}
            disabled={loadingUser || !user}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus size={18} />
            Add Course
          </button>
        </div>

        <CourseTable
          courses={courses}
          loading={loadingCourses}
          onEdit={openEditCourse}
          onDelete={askDeleteCourse}
          showEnrollment={true}
        />

        <p className="text-xs text-slate-500 px-1">
          Showing only courses belonging to user <span className="font-medium text-slate-700">#{id}</span>
          {user?.name ? ` (${user.name})` : ''}.
        </p>
      </div>

      {/* Course modal */}
      <Modal
        open={courseFormOpen}
        title={editingCourse ? 'Edit Course' : 'Add Course'}
        subtitle={
          editingCourse
            ? 'Update the course details below.'
            : `Add a new course for ${user?.name || 'this user'}.`
        }
        onClose={closeCourseForm}
      >
        <CourseForm
          initialValues={editingCourse}
          onSubmit={handleCourseSubmit}
          onCancel={closeCourseForm}
          submitting={savingCourse}
          submitLabel={editingCourse ? 'Update Course' : 'Add Course'}
        />
      </Modal>

      {/* User edit modal */}
      <Modal
        open={userFormOpen}
        title="Edit User"
        subtitle="Update the user details below."
        onClose={() => {
          if (savingUser) return;
          setUserFormOpen(false);
        }}
      >
        <UserForm
          initialValues={user}
          onSubmit={handleUserUpdate}
          onCancel={() => setUserFormOpen(false)}
          submitting={savingUser}
          submitLabel="Update User"
        />
      </Modal>

      {/* Delete course confirm */}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete course"
        message={
          courseToDelete
            ? `Are you sure you want to delete "${courseToDelete.courseName}"? This action cannot be undone.`
            : 'Are you sure you want to delete this course?'
        }
        confirmLabel="Delete Course"
        loading={deletingCourse}
        onConfirm={confirmDeleteCourse}
        onClose={() => {
          if (deletingCourse) return;
          setConfirmOpen(false);
          setCourseToDelete(null);
        }}
      />

      {/* Delete user confirm */}
      <ConfirmDialog
        open={confirmUserDeleteOpen}
        title="Delete user"
        message={
          user
            ? `Are you sure you want to delete "${user.name}"? This will also remove all of their enrolled courses. This action cannot be undone.`
            : 'Are you sure you want to delete this user?'
        }
        confirmLabel="Delete User"
        loading={deletingUser}
        onConfirm={handleDeleteUser}
        onClose={() => {
          if (deletingUser) return;
          setConfirmUserDeleteOpen(false);
        }}
      />
    </div>
  );
}
