import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, GraduationCap, Lock, Mail, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      if (!remember) {
        // Token is stored for session by default in this simple implementation.
        // "Remember me" is kept as UI affordance; secure cookie strategy can replace this later.
      }
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-2xl shadow-slate-200/70 border border-slate-200 overflow-hidden">
        {/* Left */}
        <div className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-700 to-indigo-800 p-10 text-white">
          <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-10 left-10 h-40 w-40 rounded-full bg-indigo-400/20 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/15 ring-1 ring-white/20 flex items-center justify-center">
                <GraduationCap size={26} />
              </div>
              <div>
                <p className="text-xl font-bold">EduManage</p>
                <p className="text-sm text-blue-100">User & Course Management</p>
              </div>
            </div>

            <div className="mt-16 max-w-md">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/15 text-blue-50">
                <ShieldCheck size={14} /> Secure Admin Portal
              </p>
              <h1 className="mt-5 text-4xl font-bold leading-tight">Manage users and enrollments with confidence.</h1>
              <p className="mt-4 text-blue-100 leading-relaxed">
                A professional administration platform for managing users, courses, and user-specific enrollments in one secure dashboard.
              </p>
            </div>
          </div>

          <div className="relative grid grid-cols-2 gap-4 mt-10">
            <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
              <p className="text-2xl font-bold">Secure</p>
              <p className="text-sm text-blue-100 mt-1">JWT-protected admin access</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
              <p className="text-2xl font-bold">Organized</p>
              <p className="text-sm text-blue-100 mt-1">Users, courses & enrollments</p>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <div className="flex items-center gap-3 lg:hidden mb-8">
              <div className="h-11 w-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <GraduationCap size={22} />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">EduManage</p>
                <p className="text-xs text-slate-500">User & Course Management</p>
              </div>
            </div>

            <p className="text-sm font-semibold text-blue-600">Administrator Access</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="mt-2 text-sm text-slate-500">Sign in to access the dashboard and manage the system.</p>

            {error && (
              <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    placeholder="admin@edumanage.com"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Remember me
                </label>
                <span className="text-sm text-slate-400" title="Password reset endpoint can be enabled with email config">
                  Forgot password?
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-xs text-slate-500 leading-relaxed">
              Use the administrator account configured for this environment. For local development, see the README for initial admin provisioning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
