import { LayoutDashboard, Users, BookOpen, GraduationCap, Settings, LogOut, Sparkles, ClipboardList, BarChart3 } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/enrollments', label: 'Enrollments', icon: ClipboardList },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

const bottomItems = [
  { to: '/settings', label: 'Settings', icon: Settings },
];
export default function Sidebar({ open, onClose }) {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    onClose?.();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={onClose}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-gradient-to-b from-blue-950 via-blue-900 to-blue-950 text-white border-r border-blue-800/50 shadow-2xl shadow-blue-950/30 transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/20 shadow-inner">
            <GraduationCap size={24} />
          </div>
          <div>
            <p className="text-lg font-bold text-white leading-tight">EduManage</p>
            <p className="text-xs text-blue-200/80">User Management System</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-6 overflow-y-auto">
          <div>
            <p className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-wider text-blue-300/70">Main Menu</p>
            <div className="space-y-1.5">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-white text-blue-700 shadow-md shadow-blue-950/20'
                        : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white shadow-sm' : 'bg-white/10 text-blue-200 group-hover:bg-white/15 group-hover:text-white'}`}>
                        <Icon size={18} />
                      </span>
                      <span>{label}</span>
                      {isActive && <span className="ml-auto h-2 w-2 rounded-full bg-blue-500" />}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          <div>
            <p className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-wider text-blue-300/70">System</p>
            <div className="space-y-1.5">
              {bottomItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-white text-blue-700 shadow-md shadow-blue-950/20'
                        : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white shadow-sm' : 'bg-white/10 text-blue-200 group-hover:bg-white/15 group-hover:text-white'}`}>
                        <Icon size={18} />
                      </span>
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-blue-100/85 hover:bg-white/10 hover:text-white transition-all"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-blue-200 group-hover:bg-white/15 group-hover:text-white">
                  <LogOut size={18} />
                </span>
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="px-4 py-5 border-t border-white/10 space-y-4">
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-8 w-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center">
                <Sparkles size={16} />
              </div>
              <p className="text-sm font-semibold text-white">Pro Workspace</p>
            </div>
            <p className="text-xs text-blue-100/75 leading-relaxed">Manage users, track enrollments, and keep records organized in one place.</p>
          </div>

          <div className="flex items-center gap-3 px-2">
            <img src="/admin-avatar.svg" alt="Admin" className="h-10 w-10 rounded-full ring-2 ring-white/20 object-cover bg-blue-200" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{admin?.name || 'Administrator'}</p>
              <p className="text-xs text-blue-200/70 truncate">{admin?.email || 'admin@edumanage.com'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
