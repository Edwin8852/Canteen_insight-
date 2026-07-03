import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, X, UtensilsCrossed, LayoutDashboard, 
  ShoppingCart, ListOrdered, LogOut, Bell, User
} from 'lucide-react';

const StaffLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
    { name: 'Create Order', path: '/staff/pos', icon: ShoppingCart },
    { name: 'Token Queue', path: '/staff/tokens', icon: ListOrdered },
    { name: 'Profile', path: '/staff/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navigation */}
      <header className="bg-secondary text-white sticky top-0 z-40 shadow-md">
        <div className="flex items-center justify-between px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden text-gray-300 hover:text-white"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="flex items-center gap-2">
              <div className="bg-primary p-1.5 rounded-lg">
                <UtensilsCrossed size={20} className="text-white" />
              </div>
              <span className="font-bold text-xl hidden sm:block">Canteen Insight (Staff)</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-300 hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full"></span>
            </button>
            
            <div className="flex items-center gap-3 border-l border-gray-600 pl-4">
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-white">{user?.name || 'Staff Member'}</p>
                <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold shadow-inner">
                {user?.name?.charAt(0) || 'S'}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <aside className={`
          absolute lg:static top-0 left-0 h-full bg-white w-64 border-r border-border shadow-lg lg:shadow-none
          transform transition-transform duration-300 z-30
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="flex flex-col h-full p-4">
            <nav className="flex-1 space-y-2 mt-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => `
                      flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                      ${isActive 
                        ? 'bg-primary text-white shadow-md' 
                        : 'text-textLight hover:bg-surface hover:text-secondary'
                      }
                    `}
                  >
                    <Icon size={20} />
                    {item.name}
                  </NavLink>
                );
              })}
            </nav>

            <button 
              onClick={logout}
              className="flex items-center gap-3 px-4 py-3 mt-4 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm border border-transparent hover:border-red-100"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
          <Outlet />
        </main>
        
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div 
            className="absolute inset-0 bg-secondary bg-opacity-50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}
      </div>
    </div>
  );
};

export default StaffLayout;
