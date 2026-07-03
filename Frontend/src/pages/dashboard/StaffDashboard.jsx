import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboard.service';
import { productService } from '../../services/product.service';
import { Clock, CheckCircle, Package, Utensils, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import TokenQueue from '../token/TokenQueue';
import { tokenService } from '../../services/token.service';

const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-border flex items-center justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-textLight text-sm font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-secondary">{value}</h3>
    </div>
    <div className={`p-4 rounded-xl ${colorClass}`}>
      <Icon size={28} />
    </div>
  </div>
);

const StaffDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['staffStats'],
    queryFn: dashboardService.getStats
  });

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: productService.getAll
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: dashboardService.getNotifications
  });

  const { data: dailyTokens = [] } = useQuery({
    queryKey: ['dailyTokens'],
    queryFn: tokenService.getDailyTokens,
    refetchInterval: 10000
  });

  if (statsLoading || productsLoading) {
    return <div className="flex h-64 items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  // Filter low stock products
  const lowStockProducts = products.filter(p => p.availableQuantity <= p.minimumStock);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-secondary rounded-2xl p-8 relative overflow-hidden shadow-lg border border-border">
        <div className="absolute right-0 top-0 opacity-10">
          <Utensils size={200} className="text-white transform rotate-12 translate-x-1/4 -translate-y-1/4" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white mb-2">Ready for Service!</h1>
          <p className="text-gray-300">Manage incoming orders and track kitchen production.</p>
          <div className="mt-6 flex gap-4">
            <Link to="/staff/pos" className="bg-primary hover:bg-orangeDark text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-md inline-block">
              + New POS Order
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Today's Orders" 
          value={stats?.totalOrders || 0} 
          icon={CheckCircle} 
          colorClass="bg-green-100 text-green-600" 
        />
        <StatCard 
          title="Pending Tokens" 
          value={dailyTokens.filter(t => t.status === 'Waiting' || t.status === 'Preparing').length} 
          icon={Clock} 
          colorClass="bg-orange-100 text-orange-600" 
        />
        <StatCard 
          title="Total Products" 
          value={products.length} 
          icon={Package} 
          colorClass="bg-blue-100 text-blue-600" 
        />
        <StatCard 
          title="Low Stock Items" 
          value={lowStockProducts.length} 
          icon={AlertTriangle} 
          colorClass="bg-red-100 text-red-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Live Tokens Component inside Dashboard */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-secondary">Live Token Overview</h2>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden p-6">
             {/* Reusing the token queue component but maybe a scaled down version. For now rendering the full TokenQueue */}
             <TokenQueue />
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          {/* Low Stock Alerts */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-border">
            <h3 className="font-bold text-secondary mb-4 flex items-center gap-2">
              <AlertTriangle size={18} className="text-red-500" />
              Stock Alerts
            </h3>
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-textLight">All stock levels are optimal.</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar">
                {lowStockProducts.map(p => (
                  <div key={p.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
                    <span className="text-sm font-medium text-secondary">{p.productName}</span>
                    <span className="text-xs font-bold text-red-600 bg-white px-2 py-1 rounded-md shadow-sm">
                      {p.availableQuantity} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Notifications */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-border">
            <h3 className="font-bold text-secondary mb-4">Recent Alerts</h3>
            {notifications.length === 0 ? (
              <p className="text-sm text-textLight">No recent notifications.</p>
            ) : (
              <div className="space-y-4">
                {notifications.slice(0, 3).map((n, idx) => (
                  <div key={idx} className="flex gap-3 border-b border-border last:border-0 pb-3 last:pb-0">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <div>
                      <p className="text-sm text-secondary font-medium">{n.message}</p>
                      <p className="text-xs text-textLight mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
