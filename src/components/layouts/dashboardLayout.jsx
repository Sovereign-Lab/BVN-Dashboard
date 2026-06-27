import React from 'react';
import Sidebar from './sidebars';
import Header from './header';

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-slate-50 text-left font-sans">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
