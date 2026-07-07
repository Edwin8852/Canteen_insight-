import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, X, UtensilsCrossed, LayoutDashboard, 
  ShoppingCart, Users, Package, CreditCard, 
  ListOrdered, ChefHat, Utensils, Boxes,
  Bell, UserCircle, LogOut
} from 'lucide-react';
import NotificationBell from '../components/layout/NotificationBell';

const StaffLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
    { name: 'POS', path: '/staff/pos', icon: ShoppingCart },
    { name: 'Customers', path: '/staff/customers', icon: Users },
    { name: 'Orders', path: '/staff/orders', icon: Package },
    { name: 'Payments', path: '/staff/payments', icon: CreditCard },
    { name: 'Token Queue', path: '/staff/tokens', icon: ListOrdered },
    { name: 'Kitchen Status', path: '/staff/kitchen', icon: ChefHat },
    { name: 'Combos', path: '/staff/combos', icon: Utensils },
    { name: 'Inventory', path: '/staff/inventory', icon: Boxes },
    { name: 'Notifications', path: '/staff/notifications', icon: Bell },
    { name: 'Profile', path: '/staff/profile', icon: UserCircle },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-secondary/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static top-0 left-0 h-full bg-secondary w-72 flex-shrink-0 shadow-2xl lg:shadow-none
        transform transition-transform duration-300 z-50 flex flex-col
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo Area */}
        <div className="p-6 flex items-center justify-between border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2.5 rounded-xl shadow-lg shadow-primary/30">
              <UtensilsCrossed size={24} className="text-white" />
            </div>
            <span className="font-black text-xl text-white tracking-tight">Staff Portal</span>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-all"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-col flex-1 p-4 overflow-y-auto custom-scrollbar">
          <nav className="flex-1 space-y-2 mt-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-bold text-sm
                    ${isActive 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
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
            className="flex items-center gap-3 px-4 py-3.5 mt-6 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-2xl transition-all font-bold text-sm w-full"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col overflow-hidden bg-background">
        
        {/* Header */}
        <header className="bg-white shadow-sm z-30 px-6 py-4 flex justify-between items-center border-b border-border">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 text-textLight hover:bg-surface rounded-xl transition-colors"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-2xl font-black text-secondary hidden sm:block">Dashboard</h2>
          </div>

          <div className="flex items-center gap-5">
            <NotificationBell />
            
            <div className="flex items-center gap-3 pl-5 border-l border-border">
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-secondary">{user?.name || 'Staff Member'}</p>
                <p className="text-xs font-semibold text-textLight capitalize">{user?.role || 'Staff'}</p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-white font-bold shadow-md shadow-primary/20">
                {user?.name?.charAt(0) || 'S'}
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto w-full h-full">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
};

export default StaffLayout;
