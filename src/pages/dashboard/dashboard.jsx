import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layouts/dashboardLayout';
import BVNValidationForm from '../../components/dashboard/BVNValidationForm';
import ValidationHistoryTable from '../../components/dashboard/ValidationHistoryTable';
import ValidationStats from '../../components/dashboard/ValidationStats';


const initialHistory = [
  {
    id: 'val-001',
    fullName: 'Amina Yusuf',
    bvn: '22245678919',
    phoneNumber: '08012345678',
    dateOfBirth: '1992-04-14',
    gender: 'Female',
    status: 'verified',
    validationDate: '2026-06-25 14:21',
  },
  {
    id: 'val-002',
    fullName: 'Chinedu Okafor',
    bvn: '22345678974',
    phoneNumber: '08098765432',
    dateOfBirth: '1988-10-03',
    gender: 'Male',
    status: 'failed',
    validationDate: '2026-06-25 13:48',
  },
  {
    id: 'val-003',
    fullName: 'Tola Martins',
    bvn: '22145678908',
    phoneNumber: '08123456789',
    dateOfBirth: '1995-01-22',
    gender: 'Female',
    status: 'verified',
    validationDate: '2026-06-24 16:05',
  },
  {
    id: 'val-004',
    fullName: 'Ifeanyi Eze',
    bvn: '22445678962',
    phoneNumber: '07034567891',
    dateOfBirth: '1990-09-19',
    gender: 'Male',
    status: 'failed',
    validationDate: '2026-06-24 11:32',
  },
  {
    id: 'val-005',
    fullName: 'John Doe',
    bvn: '12345678901',
    phoneNumber: '08012345678',
    dateOfBirth: '1990-01-01',
    gender: 'Male',
    status: 'verified',
    validationDate: '2026-06-23 09:14',
  },
  {
    id: 'val-006',
    fullName: 'Maryam Bello',
    bvn: '22545678933',
    phoneNumber: '09023456781',
    dateOfBirth: '1997-12-07',
    gender: 'Female',
    status: 'verified',
    validationDate: '2026-06-22 17:40',
  },
];

const mockApi = {
  getValidationHistory: async () => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    return initialHistory;
  },
  validateBvn: async (bvn) => {
    await new Promise((resolve) => setTimeout(resolve, 900));

    const isVerified = Number(bvn[bvn.length - 1]) % 2 === 1;

    return {
      success: true,
      data: {
        id: `val-${Date.now()}`,
        fullName: isVerified ? 'John Doe' : 'Unknown Customer',
        bvn,
        phoneNumber: isVerified ? '08012345678' : 'Unavailable',
        dateOfBirth: isVerified ? '1990-01-01' : 'Unavailable',
        gender: isVerified ? 'Male' : 'Unavailable',
        status: isVerified ? 'verified' : 'failed',
        validationDate: new Intl.DateTimeFormat('en-NG', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date()),
      },
    };
  },
};

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [selectedResult, setSelectedResult] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [validationLoading, setValidationLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      setHistoryLoading(true);
      const data = await mockApi.getValidationHistory();

      if (isMounted) {
        setHistory(data);
        setHistoryLoading(false);
      }
    };

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, []);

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
      const response = await mockApi.validateBvn(bvn);

      if (response.success) {
        setSelectedResult(response.data);
        setHistory((currentHistory) => [response.data, ...currentHistory]);
      }
    } finally {
      setValidationLoading(false);
    }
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

        <BVNValidationForm onValidate={handleValidate} loading={validationLoading} result={selectedResult} />

        <ValidationHistoryTable history={history} loading={historyLoading} onViewDetails={setSelectedResult} />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
