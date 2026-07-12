import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, Lock, X } from 'lucide-react';
import { theme } from '../../constant/theme';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import PasswordRequirementsChecklist from './PasswordRequirementsChecklist';

const PasswordField = ({ id, label, value, onChange, error, visible, onToggleVisibility, autoComplete }) => (
  <label htmlFor={id} className="block text-sm text-slate-600">
    <span className="mb-1 block font-medium text-slate-700">{label}</span>
    <div className="relative">
      <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-11 text-sm outline-none transition focus:border-blue-700 focus:ring-4"
        style={{ '--tw-ring-color': theme.colors.primary.light }}
      />
      <button
        type="button"
        onClick={onToggleVisibility}
        aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
    {error ? (
      <span id={`${id}-error`} role="alert" className="mt-1 block text-xs text-rose-600">
        {error}
      </span>
    ) : null}
  </label>
);

const ChangePasswordForm = ({ form, errors, submitting, onChange, onSubmit, onCancel }) => {
  const [visibility, setVisibility] = useState({ current: false, next: false, confirm: false });

  const toggleVisibility = (field) => {
    setVisibility((current) => ({ ...current, [field]: !current[field] }));
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{ color: theme.colors.primary.DEFAULT, backgroundColor: theme.colors.primary.light }}
        >
          <KeyRound size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-950">Change Password</h2>
          <p className="mt-1 text-sm text-slate-500">Use a strong password that you don't use elsewhere.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <PasswordField
          id="currentPassword"
          label="Current Password"
          value={form.currentPassword}
          onChange={(event) => onChange('currentPassword', event.target.value)}
          error={errors.currentPassword}
          visible={visibility.current}
          onToggleVisibility={() => toggleVisibility('current')}
          autoComplete="current-password"
        />

        <PasswordField
          id="newPassword"
          label="New Password"
          value={form.newPassword}
          onChange={(event) => onChange('newPassword', event.target.value)}
          error={errors.newPassword}
          visible={visibility.next}
          onToggleVisibility={() => toggleVisibility('next')}
          autoComplete="new-password"
        />

        <div>
          <PasswordStrengthMeter password={form.newPassword} />
          <PasswordRequirementsChecklist password={form.newPassword} />
        </div>

        <PasswordField
          id="confirmPassword"
          label="Confirm New Password"
          value={form.confirmPassword}
          onChange={(event) => onChange('confirmPassword', event.target.value)}
          error={errors.confirmPassword}
          visible={visibility.confirm}
          onToggleVisibility={() => toggleVisibility('confirm')}
          autoComplete="new-password"
        />

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={16} />
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
            style={{ backgroundColor: theme.colors.primary.DEFAULT }}
          >
            {submitting ? <Loader2 className="animate-spin" size={18} /> : <KeyRound size={18} />}
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ChangePasswordForm;
