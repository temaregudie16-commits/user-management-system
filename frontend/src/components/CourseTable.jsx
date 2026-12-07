import { Pencil, Trash2, BookOpen } from 'lucide-react';

const badge = (status) => {
  const s = (status || 'ACTIVE').toUpperCase();
  if (s === 'COMPLETED') return 'bg-emerald-50 text-emerald-700 ring-emerald-100';
  if (s === 'DROPPED' || s === 'INACTIVE') return 'bg-rose-50 text-rose-700 ring-rose-100';
  return 'bg-blue-50 text-blue-700 ring-blue-100';
};

export default function CourseTable({ courses, loading, onEdit, onDelete, showUser = false, showEnrollment = false }) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 animate-pulse">
              <div className="h-10 w-10 rounded-lg bg-slate-100" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-100 rounded w-1/3" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
              <div className="h-8 w-20 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <BookOpen size={26} />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">No courses found</h3>
        <p className="mt-1 text-sm text-slate-500">
          {showUser ? 'No courses have been added yet.' : 'This user has no enrolled courses yet. Add a course to get started.'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Course ID</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Course</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Description</th>
              {showEnrollment && <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Enrollment</th>}
              {showUser && <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">Assigned To</th>}
              <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {courses.map((course) => (
              <tr key={course.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    #{course.id}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <BookOpen size={16} />
                    </div>
                    <div>
                      <span className="text-sm font-medium text-slate-900 block">{course.courseName}</span>
                      <span className="text-xs text-slate-500">{course.courseCode || `#${course.id}`}{course.category ? ` • ${course.category}` : ''}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 max-w-md">
                  <p className="line-clamp-2">{course.description || <span className="text-slate-400 italic">No description</span>}</p>
                </td>
                {showEnrollment && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${badge(course.enrollmentStatus || course.status)}`}>
                        {course.enrollmentStatus || course.status || 'ACTIVE'}
                      </span>
                      <p className="text-xs text-slate-500">{course.enrollmentDate ? `Enrolled: ${course.enrollmentDate}` : 'Enrollment record linked'}</p>
                    </div>
                  </td>
                )}
                {showUser && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                    {course.userName || `User #${course.userId}`}
                  </td>
                )}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(course)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300 transition-colors"
                      title="Edit course"
                    >
                      <Pencil size={14} />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                    <button
                      onClick={() => onDelete(course)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 hover:border-rose-300 transition-colors"
                      title="Delete course"
                    >
                      <Trash2 size={14} />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
