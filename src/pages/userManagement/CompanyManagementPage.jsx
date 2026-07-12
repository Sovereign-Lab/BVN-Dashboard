import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ToastBanner from '../../components/common/ToastBanner';
import RowActionMenu from '../../components/common/RowActionMenu';
import authService from '../../services/authservices';
import { theme } from '../../constant/theme';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

const initialFormState = {
  name: '',
  address: '',
  companyCode: '',
};

const extractPayload = (response) => {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.companies)) return payload.companies;
  return [];
};

const normalizeCompany = (company, index) => ({
  id: company._id || company.id || `company-${index + 1}`,
  name: company.name || 'N/A',
  address: company.address || 'No address provided',
  companyCode: company.companyCode || '—',
  status: String(company.status || '').toLowerCase() === 'active' ? 'active' : 'inactive',
  createdAt: company.createdAt || company.created_at || '',
  raw: company,
});

const CompanyManagementPage = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [viewingCompany, setViewingCompany] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [toast, setToast] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const { currentUser } = useAuth();

  const pageSize = 8;

  useEffect(() => {
    loadCompanies();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const response = await authService.listCompanies();
      const records = extractPayload(response).map(normalizeCompany);
      setCompanies(records);
    } catch (error) {
      setToast({ type: 'error', message: error?.response?.data?.message || 'Unable to load companies at the moment.' });
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const canViewCompanies = useMemo(() => hasPermission(currentUser, 'View Company'));
  const canCreateCompany = useMemo(() => hasPermission(currentUser, 'Create Company'));
  const canEditCompany = useMemo(() => hasPermission(currentUser, 'Edit Company'));
  const canToggleCompanyStatus = useMemo(() => hasPermission(currentUser, 'Activate Company'));
  const canDeleteCompany = useMemo(() => hasPermission(currentUser, 'Delete Company'));

  const filteredCompanies = useMemo(() => {
    const query = search.trim().toLowerCase();
    return companies.filter((company) => {
      const matchesSearch =
        !query ||
        [company.name, company.address, company.companyCode].join(' ').toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'all' || company.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [companies, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / pageSize));
  const visibleCompanies = filteredCompanies.slice((page - 1) * pageSize, page * pageSize);

  const closeModal = () => {
    setShowModal(false);
    setSelectedCompany(null);
    setForm(initialFormState);
    setErrors({});
  };

  const openCreateModal = () => {
    setModalMode('create');
    setSelectedCompany(null);
    setForm(initialFormState);
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (company) => {
    setModalMode('edit');
    setSelectedCompany(company);
    setForm({
      name: company.name,
      address: company.address,
      companyCode: company.companyCode,
    });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Company name is required.';
    if (!form.companyCode.trim()) nextErrors.companyCode = 'Company code is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        address: form.address.trim(),
        companyCode: form.companyCode.trim(),
      };

      if (modalMode === 'create') {
        await authService.createCompany(payload);
        setToast({ type: 'success', message: 'Company created successfully.' });
      } else {
        await authService.updateCompany(selectedCompany.id, payload);
        setToast({ type: 'success', message: 'Company updated successfully.' });
      }

      closeModal();
      loadCompanies();
    } catch (error) {
      setToast({ type: 'error', message: error?.response?.data?.message || 'The company operation could not be completed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmStatusChange = async () => {
    if (!confirmAction?.company) return;
    try {
      const nextStatus = confirmAction.action === 'activate' ? 'active' : 'inactive';
      await authService.toggleCompanyStatus(confirmAction.company.id, nextStatus);
      setToast({ type: 'success', message: `Company ${nextStatus === 'active' ? 'activated' : 'deactivated'} successfully.` });
      setConfirmAction(null);
      loadCompanies();
    } catch (error) {
      setToast({ type: 'error', message: error?.response?.data?.message || 'The status update failed.' });
      setConfirmAction(null);
    }
  };

  const confirmDelete = async () => {
    if (!confirmAction?.company) return;
    try {
      await authService.deleteCompany(confirmAction.company.id);
      setToast({ type: 'success', message: 'Company deleted successfully.' });
      setConfirmAction(null);
      loadCompanies();
    } catch (error) {
      setToast({ type: 'error', message: error?.response?.data?.message || 'The company could not be deleted.' });
      setConfirmAction(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {toast ? <ToastBanner type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}

        {/* Header */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-800">Organisation</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-950">Companies</h1>
            <p className="mt-2 text-sm text-slate-500">Create, update, and manage the companies in your organisation.</p>
          </div>
          {canCreateCompany ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
              style={{ backgroundColor: theme.colors.primary.DEFAULT }}
            >
              <Plus size={16} />
              Create Company
            </button>
          ) : null}
        </div>

        {/* Search */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-4">
            <label className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:col-span-3">
              <div className="flex items-center gap-2">
                <Search size={16} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search companies"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </label>
            <label className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Status</span>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full bg-transparent text-sm outline-none">
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="space-y-3 p-6">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : visibleCompanies.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">No companies found yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Company Name</th>
                    <th className="px-4 py-3">Company Code</th>
                    <th className="px-4 py-3">Address</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {visibleCompanies.map((company) => (
                    <tr key={company.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{company.name}</td>
                      <td className="px-4 py-3 text-slate-600">{company.companyCode}</td>
                      <td className="px-4 py-3 text-slate-600">{company.address}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${company.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                          {company.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {company.createdAt ? new Date(company.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <RowActionMenu
                          isOpen={openMenuId === company.id}
                          onToggle={() => setOpenMenuId((current) => (current === company.id ? null : company.id))}
                          onClose={() => setOpenMenuId(null)}
                          label={`Actions for ${company.name}`}
                          items={[
                            { key: 'view', label: 'View Company', icon: Eye, visible: canViewCompanies, onClick: () => setViewingCompany(company) },
                            { key: 'edit', label: 'Edit Company', icon: Pencil, visible: canEditCompany, onClick: () => openEditModal(company) },
                            {
                              key: 'toggle-status',
                              label: company.status === 'inactive' ? 'Activate Company' : 'Deactivate Company',
                              icon: ShieldCheck,
                              visible: canToggleCompanyStatus,
                              onClick: () => setConfirmAction({ action: company.status === 'inactive' ? 'activate' : 'deactivate', company }),
                            },
                            {
                              key: 'delete',
                              label: 'Delete Company',
                              icon: Trash2,
                              visible: canDeleteCompany,
                              destructive: true,
                              onClick: () => setConfirmAction({ action: 'delete', company }),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-sm text-slate-500">
            Showing {Math.min(filteredCompanies.length, pageSize)} of {filteredCompanies.length} companies
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPage((c) => Math.max(1, c - 1))} disabled={page === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 disabled:opacity-50">Previous</button>
            <button type="button" onClick={() => setPage((c) => Math.min(totalPages, c + 1))} disabled={page === totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal ? (
        <div className="fixed inset-0 z-[50] flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{modalMode === 'create' ? 'Create Company' : 'Edit Company'}</h2>
                <p className="mt-1 text-sm text-slate-500">Fill in the details for the company.</p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">Close</button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <label className="block text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Company Name</span>
                <input
                  value={form.name}
                  onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400"
                  placeholder="e.g. Acme Corporation"
                />
                {errors.name ? <span className="mt-1 block text-xs text-rose-600">{errors.name}</span> : null}
              </label>

              <label className="block text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Company Code</span>
                <input
                  value={form.companyCode}
                  onChange={(e) => setForm((c) => ({ ...c, companyCode: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400"
                  placeholder="e.g. ACME-001"
                />
                {errors.companyCode ? <span className="mt-1 block text-xs text-rose-600">{errors.companyCode}</span> : null}
              </label>

              <label className="block text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-700">Address <span className="text-slate-400">(optional)</span></span>
                <textarea
                  value={form.address}
                  onChange={(e) => setForm((c) => ({ ...c, address: e.target.value }))}
                  rows="3"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-slate-400"
                  placeholder="e.g. 12 Victoria Island, Lagos"
                />
              </label>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
                <button type="submit" disabled={submitting} className="rounded-xl px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: theme.colors.primary.DEFAULT }}>
                  {submitting ? 'Saving...' : modalMode === 'create' ? 'Create Company' : 'Save Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* View Modal */}
      {viewingCompany ? (
        <div className="fixed inset-0 z-[50] flex items-center justify-center bg-slate-900/60 px-4 py-6">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Company Details</h2>
                <p className="mt-1 text-sm text-slate-500">{viewingCompany.name}</p>
              </div>
              <button type="button" onClick={() => setViewingCompany(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">Close</button>
            </div>
            <div className="mt-6 space-y-3 text-sm text-slate-600">
              <div><span className="font-semibold text-slate-700">Company Code</span><div>{viewingCompany.companyCode}</div></div>
              <div><span className="font-semibold text-slate-700">Address</span><div>{viewingCompany.address}</div></div>
              <div><span className="font-semibold text-slate-700">Status</span><div>{viewingCompany.status}</div></div>
              <div><span className="font-semibold text-slate-700">Created</span><div>{viewingCompany.createdAt ? new Date(viewingCompany.createdAt).toLocaleDateString() : '—'}</div></div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.action === 'delete' ? 'Delete company'
          : confirmAction?.action === 'activate' ? 'Activate company'
          : 'Deactivate company'
        }
        message={
          confirmAction?.action === 'delete'
            ? 'Deleting this company is permanent. Continue?'
            : `Are you sure you want to ${confirmAction?.action} ${confirmAction?.company?.name || 'this company'}?`
        }
        confirmLabel={
          confirmAction?.action === 'delete' ? 'Delete'
          : confirmAction?.action === 'activate' ? 'Activate'
          : 'Deactivate'
        }
        onConfirm={confirmAction?.action === 'delete' ? confirmDelete : confirmStatusChange}
        onCancel={() => setConfirmAction(null)}
        confirmClassName={
          confirmAction?.action === 'delete' ? 'bg-rose-600 text-white hover:bg-rose-700'
          : confirmAction?.action === 'activate' ? 'bg-emerald-600 text-white hover:bg-emerald-700'
          : 'bg-amber-600 text-white hover:bg-amber-700'
        }
      />
    </DashboardLayout>
  );
};

export default CompanyManagementPage;