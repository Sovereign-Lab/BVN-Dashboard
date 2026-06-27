import React from 'react';

const statusClasses = {
  verified: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  failed: 'border-rose-100 bg-rose-50 text-rose-700',
};

const statusLabels = {
  verified: 'Verified',
  failed: 'Failed',
};

const StatusBadge = ({ status }) => {
  const normalizedStatus = status?.toLowerCase() === 'verified' ? 'verified' : 'failed';

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${statusClasses[normalizedStatus]}`}>
      {statusLabels[normalizedStatus]}
    </span>
  );
};

export default StatusBadge;
