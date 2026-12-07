import { useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { enrollmentService } from '../../services/enrollmentService';
import { userService } from '../../services/userService';
import { courseService } from '../../services/courseService';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

const statusBadge = (status) => {
  const s = (status || 'ACTIVE').toUpperCase();
  if (s === 'COMPLETED') return 'bg-emerald-50 text-emerald-700 ring-emerald-100';
  if (s === 'DROPPED') return 'bg-rose-50 text-rose-700 ring-rose-100';
  return 'bg-blue-50 text-blue-700 ring-blue-100';
};

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ userId: '', courseId: '', status: 'ACTIVE' });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true); else setLoading(true);
    try {
      const [e, u, c] = await Promise.all([enrollmentService.getAll(), userService.getAll(), courseService.getAll()]);
      setEnrollments(Array.isArray(e) ? e : []);
      setUsers(Array.isArray(u) ? u : []);
      setCourses(Array.isArray(c) ? c : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load enrollments.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter((e) =>
      [e.userName, e.userEmail, e.courseName, e.courseCode, e.status, e.id].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [enrollments, query]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.userId || !form.courseId) {
      toast.error('Please select both a user and a course.');
      return;
    }
    setSaving(true);
    try {
      await enrollmentService.create({ userId: Number(form.userId), courseId: Number(form.courseId), status: form.status });
      toast.success('Enrollment created successfully.');
      setFormOpen(false);
      setForm({ userId: '', courseId: '', status: 'ACTIVE' });
      await load(true);
    } catch (err) {
      toast.error(err.message || 'Failed to create enrollment.');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (enrollment, status) => {
    try {
      await enrollmentService.updateStatus(enrollment.id, status);
      toast.success('Enrollment status updated.');
      await load(true);
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  const confirmDelete = async () => {
    if (!selected) return;
    setDeleting(true);
    try {
      await enrollmentService.remove(selected.id);
      toast.success('Enrollment removed.');
      setConfirmOpen(false);
      setSelected(null);
      await load(true);
    } catch (err) {
      toast.error(err.message || 'Failed to remove enrollment.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Enrollments</h2>
          <p className="mt-1 text-sm text-slate-500">Enroll users into courses and manage enrollment status.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => load(true)} disabled={loading || refreshing} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
          <button onClick={() => setFormOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
            <Plus size={18} /> New Enrollment
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by user, course, status..." className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
        </div>
        <p className="text-sm text-slate-500">Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of <span className="font-semibold text-slate-700">{enrollments.length}</span></p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">No enrollments found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {['ID','User','Course','Enrollment Date','Status','Actions'].map(h => (
                    <th key={h} className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 text-sm text-slate-700">#{e.id}</td>
                    <td className="px-6 py-4"><p className="text-sm font-medium text-slate-900">{e.userName}</p><p className="text-xs text-slate-500">{e.userEmail}</p></td>
                    <td className="px-6 py-4"><p className="text-sm font-medium text-slate-900">{e.courseName}</p><p className="text-xs text-slate-500">{e.courseCode || `Course #${e.courseId}`}</p></td>
                    <td className="px-6 py-4 text-sm text-slate-600">{e.enrollmentDate || '—'}</td>
                    <td className="px-6 py-4">
                      <select value={e.status || 'ACTIVE'} onChange={(ev) => updateStatus(e, ev.target.value)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset border-0 ${statusBadge(e.status)} bg-opacity-100`}>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="DROPPED">DROPPED</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => { setSelected(e); setConfirmOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100">
                        <Trash2 size={14} /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={formOpen} title="New Enrollment" subtitle="Assign a course to a user." onClose={() => !saving && setFormOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">User <span className="text-rose-500">*</span></label>
            <select value={form.userId} onChange={(e) => setForm(f => ({ ...f, userId: e.target.value }))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">Select a user</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Course <span className="text-rose-500">*</span></label>
            <select value={form.courseId} onChange={(e) => setForm(f => ({ ...f, courseId: e.target.value }))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">Select a course</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.courseName} {c.courseCode ? `(${c.courseCode})` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
            <select value={form.status} onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="ACTIVE">ACTIVE</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="DROPPED">DROPPED</option>
            </select>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} disabled={saving} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? 'Saving...' : 'Enroll User'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Remove enrollment"
        message={selected ? `Remove ${selected.userName} from "${selected.courseName}"?` : 'Remove this enrollment?'}
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => { if (!deleting) { setConfirmOpen(false); setSelected(null); } }}
      />
    </div>
  );
}
