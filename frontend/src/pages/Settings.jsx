import { useEffect, useState } from 'react';
import { Save, User, Bell, Shield, Database, Palette, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'edumanage_settings';

const defaults = {
  orgName: 'EduManage',
  adminName: 'Administrator',
  adminEmail: 'admin@edumanage.com',
  emailNotifications: true,
  enrollmentAlerts: true,
  darkModeHint: false,
  language: 'en',
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

export default function Settings() {
  const [settings, setSettings] = useState(defaults);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      toast.success('Settings saved successfully.');
    } catch {
      toast.error('Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(defaults);
    localStorage.removeItem(STORAGE_KEY);
    toast.success('Settings reset to defaults.');
  };

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-500">Manage your workspace preferences and system configuration.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile / Organization */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <User size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Profile & Organization</h3>
              <p className="text-sm text-slate-500">Basic information shown across the dashboard.</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Organization name</label>
              <input
                value={settings.orgName}
                onChange={(e) => update('orgName', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Admin name</label>
              <input
                value={settings.adminName}
                onChange={(e) => update('adminName', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Admin email</label>
              <input
                type="email"
                value={settings.adminEmail}
                onChange={(e) => update('adminEmail', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Bell size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Notifications</h3>
              <p className="text-sm text-slate-500">Control how you receive updates.</p>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">Email notifications</p>
                <p className="text-xs text-slate-500 mt-0.5">Receive email updates for important account activity.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => update('emailNotifications', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>
            <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">Enrollment alerts</p>
                <p className="text-xs text-slate-500 mt-0.5">Get notified when courses are added or removed for users.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.enrollmentAlerts}
                onChange={(e) => update('enrollmentAlerts', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>
          </div>
        </section>

        {/* System / API */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Database size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">System Configuration</h3>
              <p className="text-sm text-slate-500">Connection and environment information.</p>
            </div>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">API Base URL</label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
                <Globe size={16} className="text-slate-400" />
                <span className="truncate">{apiBase}</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">Configured via <code className="bg-slate-100 px-1 rounded">VITE_API_BASE_URL</code>.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Language</label>
              <select
                value={settings.language}
                onChange={(e) => update('language', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="en">English</option>
                <option value="am">Amharic</option>
                <option value="fr">French</option>
              </select>
            </div>
          </div>
          <div className="px-6 pb-6">
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 flex gap-3">
              <Shield size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-900">Security note</p>
                <p className="text-xs text-blue-700 mt-0.5">Authentication is not enabled in this demo. For production, add Spring Security/JWT and role-based access control.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset defaults
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <div className="text-xs text-slate-500 flex items-center gap-2 px-1">
        <Palette size={14} />
        <span>Settings are saved locally in this browser for the demo.</span>
      </div>
    </div>
  );
}
