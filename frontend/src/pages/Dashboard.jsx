import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, BookOpen, UserPlus, ArrowRight, RefreshCw, TrendingUp, Clock, Sparkles, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { userService } from '../services/userService';
import { courseService } from '../services/courseService';
import UserTable from '../components/UserTable';

export default function Dashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [usersData, coursesData] = await Promise.all([userService.getAll(), courseService.getAll()]);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setCourses(Array.isArray(coursesData) ? coursesData : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const totalUsers = users.length;
    const totalCourses = courses.length;
    const recentUsers = [...users].sort((a, b) => (b.id || 0) - (a.id || 0)).slice(0, 5);
    return { totalUsers, totalCourses, recentUsers };
  }, [users, courses]);

  const chartData = useMemo(() => {
    return [...users]
      .map((u) => ({
        name: u.name?.split(' ')[0] || `#${u.id}`,
        courses: u.courseCount ?? 0,
      }))
      .sort((a, b) => b.courses - a.courses)
      .slice(0, 6);
  }, [users]);

  const cards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-600',
      light: 'bg-blue-50 text-blue-700',
      ring: 'ring-blue-100',
      to: '/users',
      trend: 'Active records',
    },
    {
      label: 'Total Courses',
      value: stats.totalCourses,
      icon: BookOpen,
      color: 'bg-indigo-600',
      light: 'bg-indigo-50 text-indigo-700',
      ring: 'ring-indigo-100',
      to: '/courses',
      trend: 'Across all users',
    },
    {
      label: 'Recently Added',
      value: Math.min(stats.totalUsers, 5),
      icon: UserPlus,
      color: 'bg-emerald-600',
      light: 'bg-emerald-50 text-emerald-700',
      ring: 'ring-emerald-100',
      to: '/users',
      trend: 'Latest 5 users',
    },
    {
      label: 'Avg. Courses / User',
      value: stats.totalUsers ? (stats.totalCourses / stats.totalUsers).toFixed(1) : '0.0',
      icon: TrendingUp,
      color: 'bg-violet-600',
      light: 'bg-violet-50 text-violet-700',
      ring: 'ring-violet-100',
      to: '/courses',
      trend: 'Enrollment rate',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero / welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-700 p-6 sm:p-7 text-white shadow-lg shadow-blue-200/40">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute right-20 bottom-0 h-28 w-28 rounded-full bg-indigo-400/20 blur-xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-50 ring-1 ring-white/20 mb-3">
              <Sparkles size={13} />
              Admin Dashboard
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Welcome back, Administrator</h2>
            <p className="mt-2 text-sm text-blue-100 max-w-2xl">
              Monitor users, manage enrollments, and keep your records organized. Here’s a quick overview of your system today.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => load(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/25 border border-white/20 disabled:opacity-60"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
            <Link
              to="/users"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 shadow-sm"
            >
              <Plus size={16} />
              Add User
            </Link>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-lg hover:-translate-y-0.5 hover:border-slate-300 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">
                    {loading ? <span className="inline-block h-9 w-16 animate-pulse rounded-lg bg-slate-100" /> : card.value}
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <span className={`inline-block h-1.5 w-1.5 rounded-full ${card.color}`} />
                    {card.trend}
                  </div>
                </div>
                <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl ${card.color} text-white shadow-md ring-4 ${card.ring}`}>
                  <Icon size={22} />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center text-sm font-medium text-blue-600 group-hover:text-blue-700">
                View details <ArrowRight size={15} className="ml-1 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="xl:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Courses per user</h3>
              <p className="text-sm text-slate-500">Top users by enrolled courses</p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="h-72">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
            ) : chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500 text-center px-6">No data to display yet. Add users and courses to see insights.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                  />
                  <Bar dataKey="courses" fill="#2563eb" radius={[8, 8, 0, 0]} maxBarSize={48} name="Courses" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent users */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Recent users</h3>
              <p className="text-sm text-slate-500">The latest users added to the system</p>
            </div>
            <Link
              to="/users"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>
          <UserTable
            users={stats.recentUsers}
            loading={loading}
            onView={(u) => navigate(`/users/${u.id}`)}
            onEdit={(u) => navigate(`/users/${u.id}?edit=1`)}
            onDelete={(u) => navigate(`/users/${u.id}`)}
          />
          <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-blue-800">
            <Clock size={15} className="mt-0.5 flex-shrink-0 text-blue-600" />
            <p><span className="font-semibold">Tip:</span> Click <span className="font-medium">View</span> on a user to open their profile and see only the courses assigned to that specific user.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
