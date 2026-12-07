import { Bell, Menu, Search, ChevronDown, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ title, subtitle, onMenuClick }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };
  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuClick}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{title}</h1>
            {subtitle && <p className="text-sm text-slate-500 truncate">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden md:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-400 min-w-[240px] focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-300">
            <Search size={16} />
            <span>Quick search...</span>
          </div>

          <button className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors">
            <Bell size={18} />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>

          <div className="relative flex items-center gap-3 pl-2 sm:pl-3 sm:border-l sm:border-slate-200">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-800 leading-tight">{admin?.name || 'Administrator'}</p>
              <p className="text-xs text-slate-500">{admin?.email || 'admin@edumanage.com'}</p>
            </div>
            <img
              src="/admin-photo.jpg"
              alt="Administrator profile"
              className="h-10 w-10 rounded-full object-cover ring-2 ring-blue-100 shadow-sm border border-white"
            />
            <button onClick={() => setOpen((v) => !v)} className="hidden sm:inline-flex p-1 rounded-md hover:bg-slate-100 text-slate-400" aria-label="Profile menu">
              <ChevronDown size={16} />
            </button>
            {open && (
              <div className="absolute right-0 top-12 w-44 rounded-xl border border-slate-200 bg-white shadow-lg p-1.5 z-30">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                >
                  <LogOut size={15} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
