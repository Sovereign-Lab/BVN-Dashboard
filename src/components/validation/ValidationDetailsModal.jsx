import React, { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, Printer, UserRound, X } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { theme } from '../../constant/theme';

const formatPrintTimestamp = (date) => {
  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const meridiem = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${meridiem}`;
};

const ReportLetterhead = () => (
  <div className="print-report-letterhead flex items-center gap-3 border-b border-slate-200 bg-white px-6 py-5">
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg font-bold text-white"
      style={{ backgroundColor: theme.colors.primary.DEFAULT }}
    >
      L
    </div>
    <div>
      <p className="text-base font-bold text-slate-950">SFL Capital Group</p>
      <p className="text-xs text-slate-500">BVN Validation Report</p>
    </div>
  </div>
);

const customerFields = [
  ['BVN', 'bvn'],
  ['Title', 'title'],
  ['First Name', 'firstName'],
  ['Middle Name', 'middleName'],
  ['Last Name', 'lastName'],
  ['Gender', 'gender'],
  ['Date of Birth', 'dateOfBirth'],
  ['Phone Number 1', 'phoneNumber1'],
  ['Phone Number 2', 'phoneNumber2'],
  ['Email Address', 'email'],
  ['Marital Status', 'maritalStatus'],
  ['State of Origin', 'stateOfOrigin'],
  ['LGA of Origin', 'lgaOfOrigin'],
  ['State of Residence', 'stateOfResidence'],
  ['LGA of Residence', 'lgaOfResidence'],
  ['Residential Address', 'residentialAddress'],
  ['Enrollment Bank', 'enrollmentBank'],
  ['Enrollment Branch', 'enrollmentBranch'],
  ['Registration Date', 'registrationDate'],
  ['Level of Account', 'levelOfAccount'],
];

const validationFields = [
  ['Validation Date', 'dateValidated'],
  ['Validated By', 'validatedBy'],
  ['Validation Reference', 'requestReference'],
];

const resolvePhotoSrc = (imageBase64, image) => {
  if (imageBase64) {
    return imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`;
  }

  return image || '';
};

const CustomerPhotograph = ({ imageBase64, image }) => {
  const photoSrc = resolvePhotoSrc(imageBase64, image);

  return (
    <div className="print-avoid-break flex justify-center border-b border-slate-100 bg-white px-6 py-6">
      {photoSrc ? (
        <img
          src={photoSrc}
          alt="Customer photograph"
          className="h-32 w-32 rounded-xl border border-slate-200 object-cover shadow-sm"
        />
      ) : (
        <div className="flex h-32 w-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center">
          <UserRound size={28} className="text-slate-300" />
          <span className="px-2 text-[11px] font-semibold text-slate-400">No Photograph Available</span>
        </div>
      )}
    </div>
  );
};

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
        <div key={key} className={key === 'residentialAddress' ? 'rounded-xl bg-slate-50 p-4 sm:col-span-2' : 'rounded-xl bg-slate-50 p-4'}>
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt>
          <dd className="mt-2 text-sm font-bold text-slate-900">{data[key]}</dd>
        </div>
      ))}
    </dl>
  </section>
);

const ValidationDetailsModal = ({ open, validation, loading, onClose, canViewReport = true }) => {
  const [printedAt, setPrintedAt] = useState(null);

  useEffect(() => {
    if (printedAt) {
      window.print();
    }
  }, [printedAt]);

  if (!open) {
    return null;
  }

  const handlePrint = () => {
    setPrintedAt(new Date());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm print:static print:overflow-visible print:bg-transparent print:p-0 print:backdrop-blur-none">
      <div className="my-6 w-full max-w-[900px] overflow-hidden rounded-2xl bg-slate-50 shadow-2xl print:my-0 print:w-full print:max-w-none print:overflow-visible print:rounded-none print:bg-white print:shadow-none">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-950">Validation Details</h2>
            <p className="mt-1 text-sm text-slate-500">Complete customer information and validation details.</p>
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
          <div id="validation-report-print-area">
            <ReportLetterhead />
            <CustomerPhotograph imageBase64={validation.imageBase64} image={validation.image} />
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
            <FieldGrid title="Validation Details" fields={validationFields} data={validation} includeStatus />

            {printedAt ? (
              <p className="pt-2 text-center text-xs text-slate-400">
                Printed On: {formatPrintTimestamp(printedAt)}
              </p>
            ) : null}
            </div>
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
              onClick={handlePrint}
              disabled={!validation || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: theme.colors.primary.DEFAULT }}
            >
              <Printer size={18} />
              Print Report
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ValidationDetailsModal;
