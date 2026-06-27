import React from 'react';

const auditFields = [
  ['Created By', 'createdBy'],
  ['Department', 'department'],
  ['Staff Email', 'staffEmail'],
  ['Staff Role', 'staffRole'],
  ['Validation Timestamp', 'validationTimestamp'],
];

const AuditInformationCard = ({ audit }) => {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-bold text-slate-950">Audit Information</h3>
      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {auditFields.map(([label, key]) => (
          <div key={key} className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
            <dd className="mt-2 text-sm font-bold text-slate-900">{audit[key]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default AuditInformationCard;
