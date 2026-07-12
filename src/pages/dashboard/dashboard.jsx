import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import BVNValidationForm from '../../components/dashboard/BVNValidationForm';
import ValidationHistoryTable from '../../components/dashboard/ValidationHistoryTable';
import ValidationStats from '../../components/dashboard/ValidationStats';
import SuccessValidationModal from '../../components/dashboard/SuccessValidationModal';
import ValidationDetailsModal from '../../components/validation/ValidationDetailsModal';
import authService from '../../services/authservices';import { useAuth } from '../../context/AuthContext';import { hasAnyPermission, hasPermission} from '../../utils/permissions';
import { normalizeValidationRecord } from '../../utils/normalizeValidationRecord';

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [validationLoading, setValidationLoading] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedValidation, setSelectedValidation] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    let isMounted = true;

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
          const mappedHistory = sortedPayload.map(normalizeValidationRecord);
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
        const mappedResult = normalizeValidationRecord(response?.data || { bvn });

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

    setTimeout(() => {
      setSelectedValidation(selectedResult);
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
      />
    </DashboardLayout>
  );
};

export default Dashboard;
