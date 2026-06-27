import React from 'react';
import { CheckCircle2, Clock3, ShieldCheck, XCircle } from 'lucide-react';
import { theme } from '../../constant/theme';

const cards = [
  { key: 'total', label: 'Total Validations', icon: ShieldCheck, color: theme.colors.primary.DEFAULT, bg: theme.colors.primary.light },
  { key: 'verified', label: 'Successful Validations', icon: CheckCircle2, color: '#047857', bg: '#ecfdf5' },
  { key: 'failed', label: 'Failed Validations', icon: XCircle, color: '#be123c', bg: '#fff1f2' },
  { key: 'pending', label: 'Pending Validations', icon: Clock3, color: '#b45309', bg: '#fffbeb' },
];

const ValidationStats = ({ stats }) => {
  return (
    <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div key={card.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-3xl font-bold tracking-tight text-slate-950">{stats[card.key]}</p>
                <p className="mt-2 text-sm font-semibold text-slate-500">{card.label}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ color: card.color, backgroundColor: card.bg }}>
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
