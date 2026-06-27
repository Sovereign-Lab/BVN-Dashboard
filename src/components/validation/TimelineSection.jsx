import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const TimelineSection = ({ timeline }) => {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-bold text-slate-950">Activity Timeline</h3>
      <div className="mt-5 space-y-4">
        {timeline.map((item, index) => (
          <div key={item.label} className="relative flex gap-3">
            {index < timeline.length - 1 && <span className="absolute left-[15px] top-8 h-full w-px bg-slate-200" />}
            <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-800">
              <CheckCircle2 size={16} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{item.label}</p>
              <p className="mt-1 text-sm text-slate-500">{item.timestamp}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TimelineSection;
