import React, { useState } from 'react';
import Sidebar from './sidebars';
import Header from './header';

const DashboardLayout = ({ children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  return (
    <div className="flex min-h-screen overflow-hidden bg-slate-50 text-left font-sans">
      <Sidebar isMobileOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)} />

      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-0">
        <Header onMenuToggle={() => setIsMobileOpen((prev) => !prev)} onLogoutStart={() => setIsLoggingOut(true)} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>

      {isLoggingOut && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-xl">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
              Logging you out...
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
