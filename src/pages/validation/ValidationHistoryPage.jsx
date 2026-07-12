import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import ValidationDetailsModal from '../../components/validation/ValidationDetailsModal';
import ValidationFilters from '../../components/validation/ValidationFilters';
import ValidationStats from '../../components/validation/ValidationStats';
import ValidationTable from '../../components/validation/ValidationTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ToastBanner from '../../components/common/ToastBanner';
import authService from '../../services/authservices';
import { useAuth } from '../../context/AuthContext';
import { hasAnyPermission, hasPermission } from '../../utils/permissions';
import { normalizeValidationRecord } from '../../utils/normalizeValidationRecord';

const defaultFilters = {
  search: '',
  status: 'all',
  dateRange: 'all',
  startDate: '',
  endDate: '',
};

const getRecordDate = (record) => {
  if (!record.validatedAt) {
    return null;
  }

  const parsedDate = new Date(record.validatedAt);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const toUtcDateOnly = (date) => {
  const normalizedDate = new Date(date);
  return new Date(Date.UTC(normalizedDate.getUTCFullYear(), normalizedDate.getUTCMonth(), normalizedDate.getUTCDate()));
};

const isWithinDateRange = (record, filters) => {
  const recordDate = getRecordDate(record);

  if (!recordDate) {
    return false;
  }

  const now = new Date();
  const todayStart = toUtcDateOnly(now);
  const todayEnd = new Date(todayStart);
  todayEnd.setUTCDate(todayEnd.getUTCDate() + 1);

  if (filters.dateRange === 'today') {
    return recordDate >= todayStart && recordDate < todayEnd;
  }

  if (filters.dateRange === '7days' || filters.dateRange === '30days') {
    const days = filters.dateRange === '7days' ? 7 : 30;
    const start = new Date(todayStart);
    start.setUTCDate(start.getUTCDate() - days);
    return recordDate >= start && recordDate < todayEnd;
  }

  if (filters.dateRange === 'custom' && filters.startDate && filters.endDate) {
    const start = new Date(`${filters.startDate}T00:00:00Z`);
    const end = new Date(`${filters.endDate}T23:59:59.999Z`);
    return recordDate >= start && recordDate <= end;
  }

  return true;
};

const exportCsv = (records) => {
  const headers = ['Validation ID', 'BVN', 'Full Name', 'Phone Number', 'Date Validated', 'Status'];
  const rows = records.map((record) => [record.id, record.bvn, record.fullName, record.phoneNumber, record.dateValidated, record.status]);
  const csv = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'validation-history.csv';
  link.click();
  URL.revokeObjectURL(url);
};

const ValidationHistoryPage = () => {
  const [validations, setValidations] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [tableLoading, setTableLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [selectedValidation, setSelectedValidation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [toast, setToast] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        setTableLoading(true);
        const response = await authService.getValidationHistory();

        const payload = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

        if (!response?.success || !Array.isArray(payload)) {
          if (isMounted) {
            setValidations([]);
          }
          return;
        }

        const sortedPayload = [...payload].sort((firstItem, secondItem) => {
          const firstDate = firstItem?.createdAt ? new Date(firstItem.createdAt).getTime() : 0;
          const secondDate = secondItem?.createdAt ? new Date(secondItem.createdAt).getTime() : 0;
          return secondDate - firstDate;
        });

        const normalized = sortedPayload.map(normalizeValidationRecord);

        if (isMounted) {
          setValidations(normalized);
        }
      } catch (err) {
        console.error('Unable to load validation history', err);
        if (isMounted) {
          setValidations([]);
        }
      } finally {
        if (isMounted) {
          setTableLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setFilterLoading(true);
    const timeoutId = setTimeout(() => setFilterLoading(false), 250);

    return () => clearTimeout(timeoutId);
  }, [filters]);

  const filteredValidations = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return validations.filter((record) => {
      const matchesSearch =
        record.bvn.toLowerCase().includes(search) ||
        record.fullName.toLowerCase().includes(search) ||
        record.email.toLowerCase().includes(search) ||
        record.phoneNumber.toLowerCase().includes(search);
      const matchesStatus = filters.status === 'all' || record.status === filters.status;

      return matchesSearch && matchesStatus && isWithinDateRange(record, filters);
    });
  }, [filters, validations]);

  const canExportValidationHistory = useMemo(() => hasAnyPermission(currentUser, [
    'export.validation.history',
    'export.bvn.history',
    'export.validation',
    'export.reports',
    'report.export',
    'bvn.export',
  ]), [currentUser]);

  const canViewReport = useMemo(() => hasPermission(currentUser, 'View Report'), [currentUser]);

  const canDeleteValidation = useMemo(() => hasPermission(currentUser, 'Delete Validation'), [currentUser]);

  const stats = useMemo(
    () => ({
      total: validations.length,
      verified: validations.filter((item) => item.status === 'verified').length,
      failed: validations.filter((item) => item.status === 'failed').length,
      pending: validations.filter((item) => item.status === 'pending').length,
    }),
    [validations],
  );

 const handleViewDetails = async (id) => {
  setModalOpen(true);
  setModalLoading(true);

  const record = validations.find((item) => item.id === id);

  if (record) {
    setSelectedValidation(record);
  }

  setModalLoading(false);
};

  const handleDeleteRequest = (id) => {
    const record = validations.find((item) => item.id === id);
    setConfirmAction({ id, record });
  };

  const confirmDelete = async () => {
    if (!confirmAction?.id) {
      return;
    }

    try {
      await authService.deleteValidationRecord(confirmAction.id);
      setValidations((current) => current.filter((item) => item.id !== confirmAction.id));
      setToast({ type: 'success', message: 'Validation record deleted successfully.' });
      setConfirmAction(null);
    } catch (error) {
      setToast({ type: 'error', message: error?.response?.data?.message || 'The validation record could not be deleted.' });
      setConfirmAction(null);
    }
  };
  return (
    <DashboardLayout>
      <div className="space-y-7">
        {toast ? <ToastBanner type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}

        <section>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Validation History</h1>
          <p className="mt-2 text-sm text-slate-500">Monitor all BVN validation activities across the platform.</p>
        </section>

        <ValidationStats stats={stats} />
        <ValidationFilters filters={filters} onFiltersChange={setFilters} onExport={() => exportCsv(filteredValidations)} loading={filterLoading} canExport={canExportValidationHistory} />
        <ValidationTable
          validations={filteredValidations}
          loading={tableLoading || filterLoading}
          onViewDetails={handleViewDetails}
          onDelete={handleDeleteRequest}
          canDelete={canDeleteValidation}
        />
      </div>

      <ValidationDetailsModal
        open={modalOpen}
        validation={selectedValidation}
        loading={modalLoading}
        onClose={() => setModalOpen(false)}
        canViewReport={canViewReport}
      />

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title="Delete validation record"
        message={`Deleting the validation record for ${confirmAction?.record?.fullName || 'this customer'} is permanent. Continue?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmAction(null)}
        confirmClassName="bg-rose-600 text-white hover:bg-rose-700"
      />
    </DashboardLayout>
  );
};

export default ValidationHistoryPage;
