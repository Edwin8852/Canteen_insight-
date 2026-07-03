import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Tags, 
  Package, 
  Archive, 
  ChefHat, 
  UtensilsCrossed, 
  Ticket, 
  ShoppingCart, 
  CreditCard, 
  TrendingUp, 
  FileText, 
  Bell, 
  Brain,
  Users,
  Settings,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { logout, user } = useAuth();

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Categories', icon: Tags, path: '/admin/categories' },
    { name: 'Products', icon: Package, path: '/admin/products' },
    { name: 'Inventory', icon: Archive, path: '/admin/inventory' },
    { name: 'Production', icon: ChefHat, path: '/admin/production' },
    { name: 'Combos', icon: UtensilsCrossed, path: '/admin/combos' },
    { name: 'Tokens', icon: Ticket, path: '/admin/tokens' },
    { name: 'Orders', icon: ShoppingCart, path: '/admin/orders' },
    { name: 'Payments', icon: CreditCard, path: '/admin/payments' },
    { name: 'Sales', icon: TrendingUp, path: '/admin/sales' },
    { name: 'Reports', icon: FileText, path: '/admin/reports' },
    { name: 'Notifications', icon: Bell, path: '/admin/notifications' },
    { name: 'AI Analytics', icon: Brain, path: '/admin/analytics' },
    { name: 'Users', icon: Users, path: '/admin/users' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  return (
    <div className="w-64 h-screen bg-secondary text-card flex flex-col shadow-xl flex-shrink-0">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <UtensilsCrossed size={28} />
          CanteenInsight
        </h1>
        <p className="text-sm font-bold text-white mt-4">{user?.name || 'Admin User'}</p>
        <p className="text-xs text-primary capitalize">{user?.role || 'Admin'}</p>
      </div>

      <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'bg-primary text-white font-medium shadow-md'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 bg-transparent border border-gray-600 text-gray-300 hover:bg-gray-800 py-2 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
