import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import RowActionMenu from '../common/RowActionMenu';

const PAGE_SIZE = 8;

const SkeletonRows = () => (
  <>
    {Array.from({ length: 6 }).map((_, index) => (
      <tr key={index}>
        {Array.from({ length: 7 }).map((__, cellIndex) => (
          <td key={cellIndex} className="px-6 py-4">
            <div className="h-4 animate-pulse rounded bg-slate-100" />
          </td>
        ))}
      </tr>
    ))}
  </>
);

const ValidationTable = ({ validations, loading, onViewDetails, onDelete, canDelete = false }) => {
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);
  const pageCount = Math.max(1, Math.ceil(validations.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleRows = validations.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-4 font-semibold">Validation ID</th>
              <th className="px-6 py-4 font-semibold">BVN</th>
              <th className="px-6 py-4 font-semibold">Full Name</th>
              <th className="px-6 py-4 font-semibold">Phone Number</th>
              <th className="px-6 py-4 font-semibold">Date Validated</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <SkeletonRows />
            ) : visibleRows.length > 0 ? (
              visibleRows.map((item) => (
                <tr key={item.id} className="transition hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-bold text-slate-900">{item.id}</td>
                  <td className="px-6 py-4 font-mono text-slate-700">{item.bvn}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900">{item.fullName}</td>
                  <td className="px-6 py-4 text-slate-600">{item.phoneNumber}</td>
                  <td className="px-6 py-4 text-slate-600">{item.dateValidated}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-6 py-4">
                    <RowActionMenu
                      isOpen={openMenuId === item.id}
                      onToggle={() => setOpenMenuId((current) => (current === item.id ? null : item.id))}
                      onClose={() => setOpenMenuId(null)}
                      label={`Actions for ${item.fullName}`}
                      items={[
                        { key: 'view', label: 'View Details', icon: Eye, visible: true, onClick: () => onViewDetails(item.id) },
                        {
                          key: 'delete',
                          label: 'Delete',
                          icon: Trash2,
                          visible: canDelete,
                          destructive: true,
                          onClick: () => onDelete(item.id),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-6 py-16 text-center" colSpan={7}>
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-3xl">--</div>
                    <p className="mt-4 text-base font-bold text-slate-900">No validation records found.</p>
                    <p className="mt-1 text-sm text-slate-500">Try adjusting your search term or filter selection.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing {validations.length === 0 ? 0 : startIndex + 1}-{Math.min(startIndex + PAGE_SIZE, validations.length)} of {validations.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage === 1 || loading}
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
            disabled={safePage === pageCount || loading}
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

export default ValidationTable;
