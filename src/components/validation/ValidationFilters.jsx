import React from 'react';
import { CalendarDays, Download, Loader2, Search } from 'lucide-react';
import { theme } from '../../constant/theme';

const ValidationFilters = ({ filters, onFiltersChange, onExport, loading, canExport = true }) => {
  const updateFilter = (key, value) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(260px,1fr)_180px_210px_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
            placeholder="Search by BVN, name, email, or phone"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-800 focus:ring-4"
            style={{ '--tw-ring-color': theme.colors.primary.light }}
          />
        </div>

        <select
          value={filters.status}
          onChange={(event) => updateFilter('status', event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-800 focus:ring-4"
          style={{ '--tw-ring-color': theme.colors.primary.light }}
        >
          <option value="all">All</option>
          <option value="verified">Verified</option>
          <option value="failed">Failed</option>
          <option value="pending">Pending</option>
        </select>

        <div className="relative">
          <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <select
            value={filters.dateRange}
            onChange={(event) => updateFilter('dateRange', event.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-800 focus:ring-4"
            style={{ '--tw-ring-color': theme.colors.primary.light }}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="custom">Custom Date Range</option>
          </select>
        </div>

        {canExport ? (
          <button
            type="button"
            onClick={onExport}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
            style={{ backgroundColor: theme.colors.primary.DEFAULT }}
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
            Export CSV
          </button>
        ) : (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
            Export is not available for your role.
          </div>
        )}
      </div>

      {filters.dateRange === 'custom' && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => updateFilter('startDate', event.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-800 focus:ring-4 focus:ring-blue-50"
          />
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => updateFilter('endDate', event.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-800 focus:ring-4 focus:ring-blue-50"
          />
        </div>
      )}
    </section>
  );
};

export default ValidationFilters;
