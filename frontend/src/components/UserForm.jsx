import { useEffect, useState } from 'react';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const empty = { name: '', email: '' };

export default function UserForm({ initialValues, onSubmit, onCancel, submitting, submitLabel = 'Save User' }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues({
      name: initialValues?.name || '',
      email: initialValues?.email || '',
    });
    setErrors({});
  }, [initialValues]);

  const validate = () => {
    const next = {};
    const name = values.name.trim();
    const email = values.email.trim();
    if (!name) next.name = 'Name is required.';
    else if (name.length > 150) next.name = 'Name must be 150 characters or less.';

    if (!email) next.email = 'Email is required.';
    else if (!emailRegex.test(email)) next.email = 'Enter a valid email address.';
    else if (email.length > 150) next.email = 'Email must be 150 characters or less.';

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
    onSubmit({ name: values.name.trim(), email: values.email.trim().toLowerCase() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">
          Full name <span className="text-rose-500">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={values.name}
          onChange={handleChange}
          placeholder="e.g. Abebe Kebede"
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${errors.name ? 'border-rose-300 bg-rose-50/30' : 'border-slate-300 bg-white'}`}
          autoComplete="off"
        />
        {errors.name && <p className="mt-1.5 text-xs text-rose-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
          Email address <span className="text-rose-500">*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          placeholder="e.g. abebe@gmail.com"
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${errors.email ? 'border-rose-300 bg-rose-50/30' : 'border-slate-300 bg-white'}`}
          autoComplete="off"
        />
        {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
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
