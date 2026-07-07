import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { ChefHat, ListTodo, UserCircle, LogOut, Menu, X, Archive, AlertTriangle, Bell, Clock, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ChefLayout = () => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Kitchen Dashboard', path: '/chef/dashboard', icon: <ListTodo size={20} /> },
    { name: 'Assigned Orders', path: '/chef/assigned', icon: <Clock size={20} /> },
    { name: 'Preparing Orders', path: '/chef/preparing', icon: <ChefHat size={20} /> },
    { name: 'Completed Orders', path: '/chef/completed', icon: <CheckCircle size={20} /> },
    { name: 'Kitchen Stock', path: '/chef/stock', icon: <Archive size={20} /> },
    { name: 'Low Stock Alerts', path: '/chef/alerts', icon: <AlertTriangle size={20} /> },
    { name: 'Notifications', path: '/chef/notifications', icon: <Bell size={20} /> },
    { name: 'Profile', path: '/chef/profile', icon: <UserCircle size={20} /> },
  ];

  const handleLogout = () => {
    logout();
  };

  const NavContent = () => (
    <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto">
      {navItems.map((item) => (
        <NavLink
          key={item.name}
          to={item.path}
          onClick={() => setIsMobileMenuOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
              isActive 
                ? 'bg-primary text-white shadow-lg shadow-primary/30 translate-x-2' 
                : 'text-textLight hover:bg-surface hover:text-text hover:translate-x-1'
            }`
          }
        >
          {item.icon}
          <span>{item.name}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex h-screen bg-background text-text overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-secondary/20 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-72 bg-white border-r border-border flex flex-col shadow-2xl lg:shadow-none
        transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo Area */}
        <div className="h-20 flex items-center px-6 border-b border-border bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
              <ChefHat size={24} className="animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
                Kitchen KDS
              </h1>
              <p className="text-xs text-textLight font-medium">Chef Portal</p>
            </div>
          </div>
        </div>

        <NavContent />

        {/* User Profile & Logout Area */}
        <div className="p-4 border-t border-border bg-surface/30">
          <div className="flex items-center gap-3 px-2 py-3 mb-2 rounded-xl bg-white shadow-sm border border-border">
            <div className="w-10 h-10 bg-secondary text-white rounded-full flex items-center justify-center font-bold shadow-md">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-text truncate">{user?.name}</p>
              <p className="text-xs text-textLight truncate capitalize">{user?.role}</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors font-medium"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen min-w-0">
        <header className="h-20 bg-white border-b border-border flex items-center justify-between px-4 lg:px-8 shrink-0 shadow-sm z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 rounded-xl text-textLight hover:bg-surface lg:hidden transition-colors"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-semibold text-secondary hidden sm:block">Welcome, Chef {user?.name}!</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-full border border-green-200">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-sm font-medium">Kitchen Active</span>
            </div>
          </div>
        </header>
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-4 lg:p-8">
          <div className="max-w-7xl mx-auto w-full h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChefLayout;
