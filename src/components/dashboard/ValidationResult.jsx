import React from 'react';
import StatusBadge from './StatusBadge';

const fields = [
  { label: 'Full Name', key: 'fullName' },
  { label: 'BVN', key: 'bvn' },
  { label: 'Phone Number', key: 'phoneNumber' },
  { label: 'Date of Birth', key: 'dateOfBirth' },
  { label: 'Gender', key: 'gender' },
];

const ValidationResult = ({ result }) => {
  if (!result) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-950">Validation Result</h3>
          <p className="mt-1 text-sm text-slate-500">Customer information returned from the BVN validation request.</p>
        </div>
        <StatusBadge status={result.status} />
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <div key={field.key} className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{field.label}</dt>
            <dd className="mt-2 text-sm font-bold text-slate-900">{result[field.key]}</dd>
          </div>
        ))}
        <div className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Validation Status</dt>
          <dd className="mt-2">
            <StatusBadge status={result.status} />
          </dd>
        </div>
      </dl>
    </div>
  );
};

export default ValidationResult;
