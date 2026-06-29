import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import BVNValidationForm from '../../components/dashboard/BVNValidationForm';
import ValidationHistoryTable from '../../components/dashboard/ValidationHistoryTable';
import ValidationStats from '../../components/dashboard/ValidationStats';
import SuccessValidationModal from '../../components/dashboard/SuccessValidationModal';
import ValidationDetailsModal from '../../components/validation/ValidationDetailsModal';
import authService from '../../services/authservices';
import { hasAnyPermission, hasPermission} from '../../utils/permissions';

const MAX_RECENT_ITEMS = 5;

const mapValidationRecord = (customer, index) => ({
  id: customer._id || `validation-${index + 1}`,
  fullName: [customer.first_name, customer.middle_name, customer.last_name]
    .filter(Boolean)
    .join(' ')
    .trim() || 'N/A',
  bvn: customer.bvn || '',
  phoneNumber: customer.phone_number_1 || customer.phone_number_2 || 'N/A',
  dateOfBirth: customer.date_of_birth || 'N/A',
  gender: customer.gender || 'N/A',
  status: String(customer.validation_status || '').toLowerCase() === 'verified' ? 'verified' : 'failed',
  validationDate: customer.createdAt ? new Date(customer.createdAt).toLocaleString() : 'N/A',
});

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [validationLoading, setValidationLoading] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedValidation, setSelectedValidation] = useState(null);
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
      setHistoryLoading(true);

      try {
        const response = await authService.getValidationHistory();
        const payload = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

        if (isMounted) {
          const sortedPayload = [...payload].sort((firstItem, secondItem) => {
            const firstDate = firstItem?.createdAt ? new Date(firstItem.createdAt).getTime() : 0;
            const secondDate = secondItem?.createdAt ? new Date(secondItem.createdAt).getTime() : 0;
            return secondDate - firstDate;
          });
          const mappedHistory = sortedPayload.map(mapValidationRecord);
          setHistory(mappedHistory);
        }
      } catch (error) {
        console.error('Unable to load dashboard validation history', error);
        if (isMounted) {
          setHistory([]);
        }
      } finally {
        if (isMounted) {
          setHistoryLoading(false);
        }
      }
    };

    loadCurrentUser();
    loadHistory();

    return () => {
      isMounted = false;
    };
  }, []);

  const canValidateBvn = useMemo(() => hasPermission(currentUser,"Verify BVN"));
  console.log("CVD", canValidateBvn)

  const stats = useMemo(() => {
    const successful = history.filter((item) => item.status === 'verified').length;
    const failed = history.filter((item) => item.status === 'failed').length;

    return {
      total: history.length,
      successful,
      failed,
    };
  }, [history]);

  const handleValidate = async (bvn) => {
    setValidationLoading(true);

    try {
      const response = await authService.validateBvn(bvn);

      if (response?.success) {
        const mappedResult = {
          id: response?.data?._id || `validation-${Date.now()}`,
          fullName: [response?.data?.first_name, response?.data?.middle_name, response?.data?.last_name]
            .filter(Boolean)
            .join(' ')
            .trim() || 'N/A',
          bvn: response?.data?.bvn || bvn,
          phoneNumber: response?.data?.phone_number_1 || response?.data?.phone_number_2 || 'N/A',
          dateOfBirth: response?.data?.date_of_birth || 'N/A',
          gender: response?.data?.gender || 'N/A',
          status: String(response?.data?.validation_status || '').toLowerCase() === 'verified' ? 'verified' : 'failed',
          validationDate: response?.data?.createdAt ? new Date(response?.data?.createdAt).toLocaleString() : 'N/A',
        };

        setSelectedResult(mappedResult);
        setHistory((currentHistory) => [mappedResult, ...currentHistory]);
        setSuccessModalOpen(true);
      }
    } finally {
      setValidationLoading(false);
    }
  };

  const handleViewDetails = () => {
    setSuccessModalOpen(false);
    setDetailsModalOpen(true);
    setDetailsLoading(true);

    const validationPayload = {
      ...selectedResult,
      id: selectedResult?.id || 'validation-details',
      dateValidated: selectedResult?.validationDate || 'N/A',
      status: selectedResult?.status || 'verified',
      source: 'BVN API',
      requestReference: '',
      responseCode: selectedResult?.status === 'verified' ? '00' : '99',
      providerResponse: {
        firstName: selectedResult?.fullName?.split(' ')[0] || '',
        middleName: '',
        lastName: selectedResult?.fullName?.split(' ').slice(1).join(' ') || '',
        phoneNumber: selectedResult?.phoneNumber || '',
        dateOfBirth: selectedResult?.dateOfBirth || '',
        gender: selectedResult?.gender || '',
        enrollmentBank: 'N/A',
        watchlistStatus: 'N/A',
      },
      audit: {
        createdBy: 'System',
        department: 'Compliance',
        staffEmail: '',
        staffRole: 'Validator',
        validationTimestamp: selectedResult?.validationDate || 'N/A',
      },
      timeline: [
        { label: 'Validation Requested', timestamp: selectedResult?.validationDate || 'N/A' },
        { label: 'Validation Sent To Provider', timestamp: selectedResult?.validationDate || 'N/A' },
        { label: 'Response Received', timestamp: selectedResult?.validationDate || 'N/A' },
        { label: 'Validation Completed', timestamp: selectedResult?.validationDate || 'N/A' },
      ],
      failure: {
        reason: '',
        providerMessage: '',
        errorCode: '',
      },
    };

    setTimeout(() => {
      setSelectedValidation(validationPayload);
      setDetailsLoading(false);
    }, 250);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-800">BVN operations</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Validation dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Validate customer BVNs, review returned identity data, and track previous validation activity.
          </p>
        </section>

        <ValidationStats stats={stats} />

        <BVNValidationForm onValidate={handleValidate} loading={validationLoading} result={selectedResult} canValidate={canValidateBvn} />

        <ValidationHistoryTable history={history} loading={historyLoading} onViewDetails={setSelectedResult} />
      </div>

      <SuccessValidationModal
        open={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        onViewDetails={handleViewDetails}
      />

      <ValidationDetailsModal
        open={detailsModalOpen}
        validation={selectedValidation}
        loading={detailsLoading}
        onClose={() => setDetailsModalOpen(false)}
        onDownloadReport={() => {}}
      />
    </DashboardLayout>
  );
};

export default Dashboard;
