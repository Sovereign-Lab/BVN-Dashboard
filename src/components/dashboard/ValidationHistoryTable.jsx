import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import SearchFilterBar from './SearchFilterBar';
import StatusBadge from './StatusBadge';

const PAGE_SIZE = 5;

const ValidationHistoryTable = ({ history, loading, onViewDetails }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filteredHistory = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return history.filter((item) => {
      const matchesSearch =
        item.bvn.toLowerCase().includes(normalizedSearch) ||
        item.fullName.toLowerCase().includes(normalizedSearch);
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [history, searchTerm, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedHistory = filteredHistory.slice(startIndex, startIndex + PAGE_SIZE);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleFilterChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="space-y-5 border-b border-slate-100 p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Validation History</h2>
          <p className="mt-1 text-sm text-slate-500">View previously validated BVNs.</p>
        </div>
        <SearchFilterBar
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleFilterChange}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-4 font-semibold">BVN</th>
              <th className="px-6 py-4 font-semibold">Full Name</th>
              <th className="px-6 py-4 font-semibold">Validation Date</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td className="px-6 py-12 text-center text-slate-500" colSpan={5}>
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <Loader2 className="animate-spin" size={18} />
                    Loading validation history...
                  </span>
                </td>
              </tr>
            ) : paginatedHistory.length > 0 ? (
              paginatedHistory.map((item) => (
                <tr key={item.id} className="transition hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-mono text-slate-700">{item.bvn}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{item.fullName}</td>
                  <td className="px-6 py-4 text-slate-600">{item.validationDate}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onViewDetails(item)}
                      className="text-sm font-bold text-blue-700 transition hover:text-blue-900"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-6 py-12 text-center font-semibold text-slate-500" colSpan={5}>
                  No BVN validations found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing {filteredHistory.length === 0 ? 0 : startIndex + 1}-{Math.min(startIndex + PAGE_SIZE, filteredHistory.length)} of{' '}
          {filteredHistory.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft size={16} />
            Previous
          </button>
          <span className="px-2 text-sm font-semibold text-slate-500">
            Page {safePage} of {pageCount}
          </span>
          <button
            type="button"
            disabled={safePage === pageCount}
            onClick={() => setPage((currentPage) => Math.min(pageCount, currentPage + 1))}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default ValidationHistoryTable;
