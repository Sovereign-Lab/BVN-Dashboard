import React from 'react';
import { Search, Settings, Bell } from 'lucide-react';
import { theme } from '../../constant/theme';

const Header = () => {
  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8">
      <h1 className="text-2xl font-bold" style={{ color: theme.colors.slate[900] }}>Dashboard</h1>
      
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search" 
            className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm w-64 focus:outline-none focus:ring-2"
            style={{ '--tw-ring-color': theme.colors.primary.light }}
          />
        </div>

        <button className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors">
          <Settings size={20} className="text-slate-600" />
        </button>
        <button className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors">
          <Bell size={20} className="text-slate-600" />
        </button>
      </div>
    </header>
  );
};

export default Header;