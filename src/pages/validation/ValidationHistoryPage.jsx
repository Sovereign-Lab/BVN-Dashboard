import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import ValidationDetailsModal from '../../components/validation/ValidationDetailsModal';
import ValidationFilters from '../../components/validation/ValidationFilters';
import ValidationStats from '../../components/validation/ValidationStats';
import ValidationTable from '../../components/validation/ValidationTable';
import authService from '../../services/authservices';
import { hasAnyPermission } from '../../utils/permissions';

const validationRecords = [
  {
    id: 'VAL-2026-0001',
    bvn: '22245678919',
    fullName: 'Amina Yusuf',
    firstName: 'Amina',
    middleName: 'Halima',
    lastName: 'Yusuf',
    gender: 'Female',
    dateOfBirth: '1992-04-14',
    phoneNumber: '08012345678',
    email: 'amina.yusuf@example.com',
    address: '18 Admiralty Way, Lekki Phase 1, Lagos',
    dateValidated: '2026-06-25 14:21',
    status: 'verified',
    source: 'Operations Portal',
    requestReference: 'REQ-LC-882901',
    responseCode: '00',
    enrollmentBank: 'GTBank',
    watchlistStatus: 'Clear',
    createdBy: 'Grace Adeyemi',
    department: 'Customer Operations',
    staffEmail: 'grace.adeyemi@liquidcrest.com',
    staffRole: 'Compliance Analyst',
  },
  {
    id: 'VAL-2026-0002',
    bvn: '22345678974',
    fullName: 'Chinedu Okafor',
    firstName: 'Chinedu',
    middleName: 'Emeka',
    lastName: 'Okafor',
    gender: 'Male',
    dateOfBirth: '1988-10-03',
    phoneNumber: '08098765432',
    email: 'chinedu.okafor@example.com',
    address: '42 Aba Road, Port Harcourt, Rivers',
    dateValidated: '2026-06-25 13:48',
    status: 'failed',
    source: 'Support Console',
    requestReference: 'REQ-LC-882870',
    responseCode: 'BVN-404',
    enrollmentBank: 'Access Bank',
    watchlistStatus: 'Unavailable',
    createdBy: 'Bola Ibrahim',
    department: 'Customer Service',
    staffEmail: 'bola.ibrahim@liquidcrest.com',
    staffRole: 'Support Lead',
    failure: {
      reason: 'BVN record could not be matched.',
      providerMessage: 'No customer record found for supplied BVN.',
      errorCode: 'BVN-404',
    },
  },
  {
    id: 'VAL-2026-0003',
    bvn: '22145678908',
    fullName: 'Tola Martins',
    firstName: 'Tola',
    middleName: 'Racheal',
    lastName: 'Martins',
    gender: 'Female',
    dateOfBirth: '1995-01-22',
    phoneNumber: '08123456789',
    email: 'tola.martins@example.com',
    address: '7 Ring Road, Ibadan, Oyo',
    dateValidated: '2026-06-24 16:05',
    status: 'verified',
    source: 'API',
    requestReference: 'REQ-LC-881449',
    responseCode: '00',
    enrollmentBank: 'Zenith Bank',
    watchlistStatus: 'Clear',
    createdBy: 'System API',
    department: 'Digital Channels',
    staffEmail: 'api@liquidcrest.com',
    staffRole: 'Service Account',
  },
  {
    id: 'VAL-2026-0004',
    bvn: '22445678962',
    fullName: 'Ifeanyi Eze',
    firstName: 'Ifeanyi',
    middleName: 'Samuel',
    lastName: 'Eze',
    gender: 'Male',
    dateOfBirth: '1990-09-19',
    phoneNumber: '07034567891',
    email: 'ifeanyi.eze@example.com',
    address: '11 Zik Avenue, Enugu',
    dateValidated: '2026-06-24 11:32',
    status: 'pending',
    source: 'Operations Portal',
    requestReference: 'REQ-LC-881204',
    responseCode: '102',
    enrollmentBank: 'UBA',
    watchlistStatus: 'Pending',
    createdBy: 'Mary Nwachukwu',
    department: 'Compliance',
    staffEmail: 'mary.nwachukwu@liquidcrest.com',
    staffRole: 'Review Officer',
  },
  {
    id: 'VAL-2026-0005',
    bvn: '12345678901',
    fullName: 'John Doe',
    firstName: 'John',
    middleName: 'Ibrahim',
    lastName: 'Doe',
    gender: 'Male',
    dateOfBirth: '1990-01-01',
    phoneNumber: '08012345678',
    email: 'john.doe@example.com',
    address: '5 Marina Road, Lagos Island, Lagos',
    dateValidated: '2026-06-18 09:14',
    status: 'verified',
    source: 'Support Console',
    requestReference: 'REQ-LC-875340',
    responseCode: '00',
    enrollmentBank: 'First Bank',
    watchlistStatus: 'Clear',
    createdBy: 'Grace Adeyemi',
    department: 'Customer Operations',
    staffEmail: 'grace.adeyemi@liquidcrest.com',
    staffRole: 'Compliance Analyst',
  },
  {
    id: 'VAL-2026-0006',
    bvn: '22545678933',
    fullName: 'Maryam Bello',
    firstName: 'Maryam',
    middleName: 'Aisha',
    lastName: 'Bello',
    gender: 'Female',
    dateOfBirth: '1997-12-07',
    phoneNumber: '09023456781',
    email: 'maryam.bello@example.com',
    address: '9 Ahmadu Bello Way, Kano',
    dateValidated: '2026-05-29 17:40',
    status: 'failed',
    source: 'API',
    requestReference: 'REQ-LC-861991',
    responseCode: 'DOB-409',
    enrollmentBank: 'Stanbic IBTC',
    watchlistStatus: 'Clear',
    createdBy: 'System API',
    department: 'Digital Channels',
    staffEmail: 'api@liquidcrest.com',
    staffRole: 'Service Account',
    failure: {
      reason: 'Customer date of birth mismatch.',
      providerMessage: 'Submitted date of birth differs from provider record.',
      errorCode: 'DOB-409',
    },
  },
];
//

const buildDetails = (record) => ({
  ...record,
  validationTimestamp: record.dateValidated,
  providerResponse: {
    firstName: record.firstName,
    middleName: record.middleName,
    lastName: record.lastName,
    phoneNumber: record.phoneNumber,
    dateOfBirth: record.dateOfBirth,
    gender: record.gender,
    enrollmentBank: record.enrollmentBank,
    watchlistStatus: record.watchlistStatus,
  },
  audit: {
    createdBy: record.createdBy,
    department: record.department,
    staffEmail: record.staffEmail,
    staffRole: record.staffRole,
    validationTimestamp: record.dateValidated,
  },
  timeline: [
    { label: 'Validation Requested', timestamp: record.dateValidated },
    { label: 'Validation Sent To Provider', timestamp: record.dateValidated },
    { label: 'Response Received', timestamp: record.dateValidated },
    { label: record.status === 'pending' ? 'Awaiting Completion' : 'Validation Completed', timestamp: record.dateValidated },
  ],
  failure: record.failure || {
    reason: '',
    providerMessage: '',
    errorCode: '',
  },
});

const mockApi = {
  getValidationHistory: async () => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return validationRecords;
  },
  getValidationDetails: async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const record = validationRecords.find((item) => item.id === id);
    return record ? buildDetails(record) : null;
  },
};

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

const downloadReport = (validation) => {
  if (!validation) {
    return;
  }

  const reportWindow = window.open('', '_blank', 'width=900,height=700');

  if (!reportWindow) {
    return;
  }

  reportWindow.document.write(`
    <html>
      <head>
        <title>${validation.id} Validation Report</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; padding: 32px; }
          h1 { margin-bottom: 4px; }
          h2 { margin-top: 28px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
          dl { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
          dt { color: #64748b; font-size: 12px; text-transform: uppercase; }
          dd { margin: 4px 0 0; font-weight: 700; }
        </style>
      </head>
      <body>
        <h1>Validation Report</h1>
        <p>${validation.id}</p>
        <h2>Customer Information</h2>
        <dl>
          <div><dt>Full Name</dt><dd>${validation.fullName}</dd></div>
          <div><dt>BVN</dt><dd>${validation.bvn}</dd></div>
          <div><dt>Phone Number</dt><dd>${validation.phoneNumber}</dd></div>
          <div><dt>Email</dt><dd>${validation.email}</dd></div>
          <div><dt>Status</dt><dd>${validation.status}</dd></div>
          <div><dt>Date Validated</dt><dd>${validation.dateValidated}</dd></div>
          <div><dt>Gender</dt><dd>${validation.gender}</dd></div>
          <div><dt>Date of Birth</dt><dd>${validation.dateOfBirth}</dd></div>
          <div><dt>Residential Address</dt><dd>${validation.address}</dd></div>
        </dl>
        <h2>Validation Information</h2>
        <dl>
          <div><dt>Validation Source</dt><dd>${validation.source}</dd></div>
          <div><dt>Request Reference</dt><dd>${validation.requestReference}</dd></div>
          <div><dt>Response Code</dt><dd>${validation.responseCode}</dd></div>
          <div><dt>Enrollment Bank</dt><dd>${validation.enrollmentBank}</dd></div>
          <div><dt>Watchlist Status</dt><dd>${validation.watchlistStatus}</dd></div>
        </dl>
        <h2>Audit Information</h2>
        <dl>
          <div><dt>Created By</dt><dd>${validation.audit.createdBy}</dd></div>
          <div><dt>Department</dt><dd>${validation.audit.department}</dd></div>
          <div><dt>Staff Email</dt><dd>${validation.audit.staffEmail}</dd></div>
          <div><dt>Staff Role</dt><dd>${validation.audit.staffRole}</dd></div>
        </dl>
      </body>
    </html>
  `);
  reportWindow.document.close();
  reportWindow.print();
};

const ValidationHistoryPage = () => {
  const [validations, setValidations] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [tableLoading, setTableLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [selectedValidation, setSelectedValidation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadCurrentUser = async () => {
      try {
        const response = await authService.userDetails();
        const userPayload = response?.user || response?.data?.user || response?.data || response;
        if (isMounted) {
          setCurrentUser(userPayload || null);
        }
      } catch (error) {
        console.error('Unable to load current user permissions', error);
        if (isMounted) {
          setCurrentUser(null);
        }
      }
    };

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

        const normalized = sortedPayload.map((customer, index) => ({
          id: customer._id || `validation-${index + 1}`,
          bvn: customer.bvn || '',
          fullName: [customer.first_name, customer.middle_name, customer.last_name]
            .filter(Boolean)
            .join(' ')
            .trim() || 'N/A',
          firstName: customer.first_name || '',
          middleName: customer.middle_name || '',
          lastName: customer.last_name || '',
          gender: customer.gender || 'N/A',
          dateOfBirth: customer.date_of_birth || 'N/A',
          phoneNumber: customer.phone_number_1 || customer.phone_number_2 || 'N/A',
          email: customer.email || 'N/A',
          address: customer.residential_address || 'N/A',
          dateValidated: customer.createdAt
            ? new Date(customer.createdAt).toLocaleString()
            : 'N/A',
          validatedAt: customer.createdAt || null,
          status:
            String(customer.validation_status || '').toLowerCase() === 'verified'
              ? 'verified'
              : String(customer.validation_status || '').toLowerCase() === 'pending'
                ? 'pending'
                : 'failed',
          source: 'BVN API',
          requestReference: customer.request_reference || '',
          responseCode: String(customer.validation_status || '').toLowerCase() === 'verified' ? '00' : '99',
          enrollmentBank: customer.enrollment_bank || 'N/A',
          watchlistStatus: customer.watch_listed ?? 'N/A',
          createdBy: customer.validated_by_name || customer.validated_by || 'System',
          department: 'Compliance',
          staffEmail: customer.validated_by_email || '',
          staffRole: 'Validator',
        }));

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

    loadCurrentUser();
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

  const canViewReport = useMemo(() => hasAnyPermission(currentUser, [
    'view.report',
    'view.reports',
    'report.view',
    'reports.view',
    'report.download',
  ]), [currentUser]);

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
    setSelectedValidation(buildDetails(record));
  }

  setModalLoading(false);
};
  return (
    <DashboardLayout>
      <div className="space-y-7">
        <section>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Validation History</h1>
          <p className="mt-2 text-sm text-slate-500">Monitor all BVN validation activities across the platform.</p>
        </section>

        <ValidationStats stats={stats} />
        <ValidationFilters filters={filters} onFiltersChange={setFilters} onExport={() => exportCsv(filteredValidations)} loading={filterLoading} canExport={canExportValidationHistory} />
        <ValidationTable validations={filteredValidations} loading={tableLoading || filterLoading} onViewDetails={handleViewDetails} />
      </div>

      <ValidationDetailsModal
        open={modalOpen}
        validation={selectedValidation}
        loading={modalLoading}
        onClose={() => setModalOpen(false)}
        onDownloadReport={downloadReport}
        canViewReport={canViewReport}
      />
    </DashboardLayout>
  );
};

export default ValidationHistoryPage;
