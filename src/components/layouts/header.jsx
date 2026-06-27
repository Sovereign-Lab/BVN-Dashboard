import React from 'react';
import { Bell, Menu, Search, Settings } from 'lucide-react';
import { theme } from '../../constant/theme';

const Header = () => {
  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 lg:hidden">
          <Menu size={20} />
        </button>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Liquidcrest</p>
          <h1 className="text-xl font-bold sm:text-2xl" style={{ color: theme.colors.slate[900] }}>Dashboard</h1>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="relative hidden sm:block">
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
