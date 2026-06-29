import React, { useMemo, useState } from 'react';
import { Fingerprint, Loader2 } from 'lucide-react';
import { theme } from '../../constant/theme';
import ValidationResult from './ValidationResult';

const BVNValidationForm = ({ onValidate, loading, result, canValidate = true }) => {
  const [bvn, setBvn] = useState('');

  const isValid = useMemo(() => /^\d{11}$/.test(bvn), [bvn]);

  const handleChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 11);
    setBvn(digitsOnly);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!isValid || loading) {
      return;
    }

    onValidate(bvn);
  };

  return (
    <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
            style={{ color: theme.colors.primary.DEFAULT, backgroundColor: theme.colors.primary.light }}
          >
            <Fingerprint size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-950">Validate BVN</h2>
            <p className="mt-1 text-sm text-slate-500">Enter a customer's BVN to validate and retrieve their information.</p>
          </div>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="bvn" className="block text-sm font-semibold text-slate-700">
              BVN Number
            </label>
            <input
              id="bvn"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={bvn}
              onChange={handleChange}
              placeholder="Enter BVN"
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-700 focus:ring-4"
              style={{ '--tw-ring-color': theme.colors.primary.light }}
            />
            <div className="mt-2 flex items-center justify-between gap-3 text-xs">
              <p className={isValid || bvn.length === 0 ? 'text-slate-500' : 'text-rose-600'}>BVN must be exactly 11 digits.</p>
              <p className="font-semibold text-slate-400">{bvn.length}/11</p>
            </div>
          </div>

          {canValidate ? (
            <button
              type="submit"
              disabled={!isValid || loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
              style={{ backgroundColor: theme.colors.primary.DEFAULT }}
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Fingerprint size={18} />}
              {loading ? 'Validating...' : 'Validate BVN'}
            </button>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
              You do not currently have permission to validate BVNs.
            </div>
          )}
        </form>
      </div>

      <ValidationResult result={result} />
    </section>
  );
};

export default BVNValidationForm;
