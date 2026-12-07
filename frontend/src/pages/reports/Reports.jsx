import { Download, FileSpreadsheet, Users, BookOpen, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import { reportService } from '../../services/reportService';

const cards = [
  { title: 'Users Report', desc: 'Export all users including status and registration date.', icon: Users, action: () => reportService.downloadUsers(), file: 'users-report.csv', color: 'bg-blue-50 text-blue-600' },
  { title: 'Courses Report', desc: 'Export all courses including code, category, and status.', icon: BookOpen, action: () => reportService.downloadCourses(), file: 'courses-report.csv', color: 'bg-indigo-50 text-indigo-600' },
  { title: 'Enrollments Report', desc: 'Export enrollment records with user/course details.', icon: ClipboardList, action: () => reportService.downloadEnrollments(), file: 'enrollments-report.csv', color: 'bg-emerald-50 text-emerald-600' },
];

export default function Reports() {
  const handleDownload = async (card) => {
    try {
      await card.action();
      toast.success(`${card.title} downloaded.`);
    } catch (err) {
      toast.error(err.message || 'Failed to download report.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Reports & Analytics</h2>
        <p className="mt-1 text-sm text-slate-500">Export system data for review and documentation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon size={22} />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{card.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{card.desc}</p>
              <button onClick={() => handleDownload(card)} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                <Download size={16} /> Download CSV
              </button>
              <p className="mt-3 text-xs text-slate-400 flex items-center gap-1"><FileSpreadsheet size={13} /> {card.file}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h3 className="text-base font-semibold text-slate-900">Notes</h3>
        <ul className="mt-3 text-sm text-slate-600 space-y-2 list-disc pl-5">
          <li>Reports are generated from live database data via protected backend endpoints.</li>
          <li>For the academic requirement, use <strong>Users → View</strong> to confirm a selected user shows only their own enrolled courses.</li>
          <li>CSV exports can be opened in Excel or Google Sheets.</li>
        </ul>
      </div>
    </div>
  );
}
