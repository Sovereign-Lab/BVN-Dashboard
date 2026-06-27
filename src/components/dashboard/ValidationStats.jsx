import React from 'react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { theme } from '../../constant/theme';

const statsConfig = [
  {
    key: 'total',
    label: 'Total Validations',
    description: 'Count of all validations',
    icon: ShieldCheck,
    color: theme.colors.primary.DEFAULT,
    background: theme.colors.primary.light,
  },
  {
    key: 'successful',
    label: 'Successful Validations',
    description: 'Count of verified BVNs',
    icon: CheckCircle2,
    color: '#047857',
    background: '#ecfdf5',
  },
  {
    key: 'failed',
    label: 'Failed Validations',
    description: 'Count of failed validations',
    icon: XCircle,
    color: '#be123c',
    background: '#fff1f2',
  },
];

const ValidationStats = ({ stats }) => {
  return (
    <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {statsConfig.map((item) => {
        const Icon = item.icon;

        return (
          <div key={item.key} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">{item.label}</p>
                <p className="mt-3 text-4xl font-bold tracking-tight text-slate-950">{stats[item.key]}</p>
                <p className="mt-2 text-sm text-slate-500">{item.description}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ color: item.color, backgroundColor: item.background }}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default ValidationStats;
