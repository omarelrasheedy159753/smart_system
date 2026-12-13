
import { useState } from 'react';
import { X, Loader2, Building2 } from 'lucide-react';
import { createProvider } from '../api/adminApi';

const INITIAL_FORM = {
  organization_name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function AddProviderModal({
  onClose,
  onCreated,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      await createProvider({
        organization_name: form.organization_name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      onClose();
      onCreated?.();

    } catch (err) {
      setError(err.message || 'Failed to create provider.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-provider-title"
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>

            <div>
              <h2
                id="add-provider-title"
                className="text-lg font-bold text-slate-900"
              >
                Add new provider
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Register a new service provider.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Organization name *
              </label>

              <input
                type="text"
                name="organization_name"
                value={form.organization_name}
                onChange={handleChange}
                placeholder="Enter company name"
                required
                maxLength={150}
                disabled={loading}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email address *
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="company@example.com"
                required
                maxLength={254}
                disabled={loading}
                autoComplete="email"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Initial password *
              </label>

              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={loading}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confirm password *
              </label>

              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm initial password"
                required
                autoComplete="new-password"
                disabled={loading}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <p className="text-xs text-slate-400">
              The password will be hashed by the backend before
              being stored.
            </p>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-rose-50 text-rose-700 text-xs"
              >
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
            >
              {loading && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              )}

              {loading ? 'Creating...' : 'Add Provider'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
