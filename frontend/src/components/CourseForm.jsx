import { useEffect, useState } from 'react';

const empty = { courseName: '', description: '' };

export default function CourseForm({ initialValues, onSubmit, onCancel, submitting, submitLabel = 'Save Course' }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues({
      courseName: initialValues?.courseName || '',
      description: initialValues?.description || '',
    });
    setErrors({});
  }, [initialValues]);

  const validate = () => {
    const next = {};
    const name = values.courseName.trim();
    const desc = values.description.trim();
    if (!name) next.courseName = 'Course name is required.';
    else if (name.length > 150) next.courseName = 'Course name must be 150 characters or less.';
    if (desc.length > 2000) next.description = 'Description must be 2000 characters or less.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      courseName: values.courseName.trim(),
      description: values.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="courseName" className="block text-sm font-medium text-slate-700 mb-1.5">
          Course name <span className="text-rose-500">*</span>
        </label>
        <input
          id="courseName"
          name="courseName"
          type="text"
          value={values.courseName}
          onChange={handleChange}
          placeholder="e.g. Java Programming"
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${errors.courseName ? 'border-rose-300 bg-rose-50/30' : 'border-slate-300 bg-white'}`}
          autoComplete="off"
        />
        {errors.courseName && <p className="mt-1.5 text-xs text-rose-600">{errors.courseName}</p>}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1.5">
          Description <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={values.description}
          onChange={handleChange}
          placeholder="Brief description of the course..."
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-y ${errors.description ? 'border-rose-300 bg-rose-50/30' : 'border-slate-300 bg-white'}`}
        />
        <div className="mt-1.5 flex items-center justify-between">
          {errors.description ? <p className="text-xs text-rose-600">{errors.description}</p> : <span />}
          <p className="text-xs text-slate-400">{values.description.length}/2000</p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
