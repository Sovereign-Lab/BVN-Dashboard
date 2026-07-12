import React from 'react';
import { CheckCircle2, Loader2, Pencil, RotateCcw, Save, XCircle } from 'lucide-react';
import { theme } from '../../constant/theme';

const formatDate = (value) => {
  if (!value) {
    return 'N/A';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleString();
};

const inputClassName =
  'mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-700 focus:ring-4';

const ReadOnlyField = ({ label, value }) => (
  <div className="rounded-xl bg-slate-50 p-4">
    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
    <p className="mt-2 truncate text-sm font-bold text-slate-900">{value}</p>
  </div>
);

const EditableField = ({ id, label, value, onChange, error }) => (
  <div className="rounded-xl bg-slate-50 p-4">
    <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-slate-400">
      {label}
    </label>
    <input
      id={id}
      value={value}
      onChange={onChange}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className={inputClassName}
      style={{ '--tw-ring-color': theme.colors.primary.light }}
    />
    {error ? (
      <span id={`${id}-error`} role="alert" className="mt-1 block text-xs text-rose-600">
        {error}
      </span>
    ) : null}
  </div>
);

const ProfileCard = ({ mode, profile, form, errors, loading, saving, onEdit, onChange, onSubmit, onCancel }) => {
  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-full bg-slate-100" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="rounded-xl bg-slate-50 p-4">
              <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-4 w-32 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  const isEditing = mode === 'edit';
  const avatarSrc =
    (isEditing ? form.avatarUrl : profile.avatarUrl) ||
    `https://ui-avatars.com/api/?background=012269&color=fff&name=${encodeURIComponent(profile.firstName || '')}+${encodeURIComponent(profile.lastName || '')}`;
  const displayFullName = isEditing
    ? [form.firstName, form.lastName].filter(Boolean).join(' ').trim() || 'N/A'
    : profile.fullName;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <img
            src={avatarSrc}
            alt={`${profile.fullName || 'User'} avatar`}
            className="h-20 w-20 shrink-0 rounded-full border border-slate-100 object-cover"
          />
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-slate-950">{displayFullName}</h2>
            <p className="truncate text-sm text-slate-500">{profile.email}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span
                className="rounded-full px-3 py-1 text-xs font-bold"
                style={{ color: theme.colors.primary.DEFAULT, backgroundColor: theme.colors.primary.light }}
              >
                {profile.role}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  profile.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {profile.status === 'active' ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                {profile.status === 'active' ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 sm:self-auto"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        ) : null}
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-6">
        {isEditing ? (
          <div className="mb-5 max-w-md">
            <label htmlFor="avatarUrl" className="mb-1 block text-sm font-medium text-slate-700">
              Profile Picture URL <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="avatarUrl"
              value={form.avatarUrl}
              onChange={(event) => onChange('avatarUrl', event.target.value)}
              placeholder="https://example.com/photo.jpg"
              aria-invalid={Boolean(errors.avatarUrl)}
              aria-describedby={errors.avatarUrl ? 'avatarUrl-error' : undefined}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-700 focus:ring-4"
              style={{ '--tw-ring-color': theme.colors.primary.light }}
            />
            {errors.avatarUrl ? (
              <span id="avatarUrl-error" role="alert" className="mt-1 block text-xs text-rose-600">
                {errors.avatarUrl}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {isEditing ? (
            <EditableField
              id="firstName"
              label="First Name"
              value={form.firstName}
              onChange={(event) => onChange('firstName', event.target.value)}
              error={errors.firstName}
            />
          ) : (
            <ReadOnlyField label="First Name" value={profile.firstName || 'N/A'} />
          )}

          {isEditing ? (
            <EditableField
              id="lastName"
              label="Last Name"
              value={form.lastName}
              onChange={(event) => onChange('lastName', event.target.value)}
              error={errors.lastName}
            />
          ) : (
            <ReadOnlyField label="Last Name" value={profile.lastName || 'N/A'} />
          )}

          <ReadOnlyField label="Full Name" value={displayFullName} />

          <ReadOnlyField label="Email Address" value={profile.email || 'N/A'} />

          {isEditing ? (
            <EditableField
              id="phoneNumber"
              label="Phone Number"
              value={form.phoneNumber}
              onChange={(event) => onChange('phoneNumber', event.target.value)}
              error={errors.phoneNumber}
            />
          ) : (
            <ReadOnlyField label="Phone Number" value={profile.phoneNumber || 'N/A'} />
          )}

          <ReadOnlyField label="Role" value={profile.role} />
          <ReadOnlyField label="Department" value={profile.department} />
          <ReadOnlyField label="Access Level" value={profile.accessLevel} />
          <ReadOnlyField label="Account Status" value={profile.status === 'active' ? 'Active' : 'Inactive'} />
          <ReadOnlyField label="Date Joined" value={formatDate(profile.createdAt)} />
          {profile.lastLogin ? <ReadOnlyField label="Last Login" value={formatDate(profile.lastLogin)} /> : null}
        </div>

        {isEditing ? (
          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: theme.colors.primary.DEFAULT }}
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        ) : null}
      </form>
    </section>
  );
};

export default ProfileCard;
