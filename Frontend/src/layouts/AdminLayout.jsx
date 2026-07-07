import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import NotificationBell from '../components/layout/NotificationBell';

const AdminLayout = () => {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar can go here */}
        <header className="bg-white shadow-sm z-10 p-4 flex justify-between items-center border-b border-border">
          <h2 className="text-xl font-semibold text-secondary">Control Panel</h2>
          <div className="flex items-center gap-4 pr-4">
            <NotificationBell />
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
