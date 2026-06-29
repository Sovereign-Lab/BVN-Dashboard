import React from 'react';
import { AlertTriangle, Download, Loader2, X } from 'lucide-react';
import StatusBadge from './StatusBadge';
import AuditInformationCard from './AuditInformationCard';
import TimelineSection from './TimelineSection';
import { theme } from '../../constant/theme';

const customerFields = [
  ['Full Name', 'fullName'],
  ['BVN', 'bvn'],
  ['Gender', 'gender'],
  ['Date of Birth', 'dateOfBirth'],
  ['Phone Number', 'phoneNumber'],
  ['Email Address', 'email'],
  ['Residential Address', 'address'],
];

const validationFields = [
  ['Validation ID', 'id'],
  ['Validation Date', 'dateValidated'],
  ['Validation Source', 'source'],
  ['Request Reference', 'requestReference'],
  ['Response Code', 'responseCode'],
];

const responseFields = [
  ['First Name', 'firstName'],
  ['Middle Name', 'middleName'],
  ['Last Name', 'lastName'],
  ['Phone Number', 'phoneNumber'],
  ['Date of Birth', 'dateOfBirth'],
  ['Gender', 'gender'],
  ['Enrollment Bank', 'enrollmentBank'],
  ['Watchlist Status', 'watchlistStatus'],
];

const FieldGrid = ({ title, fields, data, includeStatus }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5">
    <h3 className="text-base font-bold text-slate-950">{title}</h3>
    <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {includeStatus && (
        <div className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Validation Status</dt>
          <dd className="mt-2">
            <StatusBadge status={data.status} />
          </dd>
        </div>
      )}
      {fields.map(([label, key]) => (
        <div key={key} className={key === 'address' ? 'rounded-xl bg-slate-50 p-4 sm:col-span-2' : 'rounded-xl bg-slate-50 p-4'}>
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
          <dd className="mt-2 text-sm font-bold text-slate-900">{data[key]}</dd>
        </div>
      ))}
    </dl>
  </section>
);

const ValidationDetailsModal = ({ open, validation, loading, onClose, onDownloadReport, canViewReport = true }) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="my-6 w-full max-w-[900px] overflow-hidden rounded-2xl bg-slate-50 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-950">Validation Details</h2>
            <p className="mt-1 text-sm text-slate-500">Complete validation record and provider response.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50">
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[460px] items-center justify-center">
            <span className="inline-flex items-center gap-3 text-sm font-bold text-slate-600">
              <Loader2 className="animate-spin" size={22} />
              Loading validation details...
            </span>
          </div>
        ) : validation ? (
          <div className="space-y-5 p-6">
            {validation.status === 'failed' && (
              <section className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-rose-800">
                <div className="flex gap-3">
                  <AlertTriangle className="mt-0.5 shrink-0" size={22} />
                  <div>
                    <h3 className="font-bold">Failed Validation</h3>
                    <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                      <div>
                        <dt className="font-semibold">Failure Reason</dt>
                        <dd>{validation.failure.reason}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold">Provider Message</dt>
                        <dd>{validation.failure.providerMessage}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold">Error Code</dt>
                        <dd>{validation.failure.errorCode}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </section>
            )}

            <FieldGrid title="Customer Information" fields={customerFields} data={validation} />
            <FieldGrid title="Validation Information" fields={validationFields} data={validation} includeStatus />
            <FieldGrid title="Verification Response" fields={responseFields} data={validation.providerResponse} />
            <AuditInformationCard audit={validation.audit} />
            <TimelineSection timeline={validation.timeline} />
          </div>
        ) : null}

        <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
          {canViewReport ? (
            <button
              type="button"
              onClick={() => onDownloadReport(validation)}
              disabled={!validation || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: theme.colors.primary.DEFAULT }}
            >
              <Download size={18} />
              Download Report
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ValidationDetailsModal;
