import React from 'react';

const styles = {
  verified: 'border-emerald-100 bg-emerald-50 text-emerald-700',
  failed: 'border-rose-100 bg-rose-50 text-rose-700',
  pending: 'border-amber-100 bg-amber-50 text-amber-700',
};

const labels = {
  verified: 'Verified',
  failed: 'Failed',
  pending: 'Pending',
};

const StatusBadge = ({ status }) => {
  const normalizedStatus = status?.toLowerCase() || 'pending';

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${styles[normalizedStatus] || styles.pending}`}>
      {labels[normalizedStatus] || 'Pending'}
    </span>
  );
};

export default StatusBadge;
