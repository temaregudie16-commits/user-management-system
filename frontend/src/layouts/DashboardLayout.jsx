import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const titles = {
  '/': { title: 'Dashboard', subtitle: 'Overview of users and course enrollments.' },
  '/users': { title: 'User Management', subtitle: 'Manage users and their information.' },
  '/courses': { title: 'Courses', subtitle: 'View and manage all course enrollments.' },
  '/settings': { title: 'Settings', subtitle: 'Manage workspace preferences and configuration.' },
};

function getTitle(pathname) {
  if (pathname.startsWith('/users/')) {
    return { title: 'User Details', subtitle: 'View user profile and enrolled courses.' };
  }
  return titles[pathname] || { title: 'EduManage', subtitle: 'User management system.' };
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { title, subtitle } = getTitle(location.pathname);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 min-w-0 flex flex-col">
          <Navbar title={title} subtitle={subtitle} onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
            <Outlet />
          </main>
          <footer className="px-6 py-4 text-xs text-slate-500 border-t border-slate-200 bg-white/60">
            © {new Date().getFullYear()} EduManage. User Management System.
          </footer>
        </div>
      </div>
    </div>
  );
}
