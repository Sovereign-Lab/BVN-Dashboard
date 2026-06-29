import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { theme } from '../../constant/theme';

const SuccessValidationModal = ({ open, onClose, onViewDetails }) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.primary.light }}>
          <CheckCircle2 size={28} style={{ color: theme.colors.primary.DEFAULT }} />
        </div>

        <div className="mt-5 text-center">
          <h3 className="text-xl font-bold text-slate-950">BVN Validated Successfully</h3>
          <p className="mt-2 text-sm text-slate-500">
            The BVN has been successfully validated and the customer information has been saved.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onViewDetails}
            className="rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition"
            style={{ backgroundColor: theme.colors.primary.DEFAULT }}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessValidationModal;
