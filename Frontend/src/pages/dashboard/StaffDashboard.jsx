import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboard.service';
import { Clock, CheckCircle, Package, Utensils, AlertTriangle, TrendingUp, IndianRupee, Activity, ShoppingCart, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import TokenQueue from '../token/TokenQueue';
import KitchenAlertsWidget from '../../components/dashboard/KitchenAlertsWidget';

const StatCard = ({ title, value, icon: Icon, colorClass, subtitle }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-border flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg transition-all">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-2xl ${colorClass} bg-opacity-20`}>
        <Icon size={24} className={colorClass.replace('bg-', 'text-').replace('-100', '-600')} />
      </div>
    </div>
    <div>
      <h3 className="text-3xl font-black text-secondary">{value}</h3>
      <p className="text-textLight text-sm font-bold mt-1">{title}</p>
      {subtitle && <p className="text-xs font-medium text-gray-400 mt-2">{subtitle}</p>}
    </div>
  </div>
);

const StaffDashboard = () => {
  const { data: stats, isLoading, isError, refetch } = useQuery({
    queryKey: ['staffSummary'],
    queryFn: dashboardService.getStaffSummary,
    refetchInterval: 30000 // Auto-refresh every 30 seconds
  });

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-red-50 rounded-3xl border border-red-100 p-8 text-center">
        <AlertTriangle size={48} className="text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-red-700">Unable to load dashboard</h2>
        <p className="text-red-600/70 mb-6">There was a problem connecting to the server.</p>
        <button onClick={() => refetch()} className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors">
          Retry Connection
        </button>
      </div>
    );
  }

  if (isLoading && !stats) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-40 bg-gray-200 rounded-3xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => <div key={i} className="h-40 bg-gray-200 rounded-3xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-secondary to-gray-800 rounded-3xl p-8 md:p-10 relative overflow-hidden shadow-xl border border-gray-700">
        <div className="absolute right-0 top-0 opacity-10">
          <Utensils size={240} className="text-white transform rotate-12 translate-x-1/4 -translate-y-1/4" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-end gap-6">
          <div>
            <h1 className="text-4xl font-black text-white mb-3 tracking-tight">Ready for Service!</h1>
            <p className="text-gray-300 font-medium max-w-lg">Monitor real-time operations, track incoming orders, and manage kitchen production efficiently.</p>
          </div>
          <Link to="/staff/pos" className="bg-primary hover:bg-orangeDark text-white px-8 py-3.5 rounded-2xl font-bold transition-all shadow-lg hover:shadow-primary/30 inline-flex items-center gap-2 whitespace-nowrap">
            <ShoppingCart size={20} />
            New POS Order
          </Link>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Today's Orders" 
          value={stats?.todayOrders || 0} 
          icon={ShoppingCart} 
          colorClass="bg-blue-100 text-blue-600" 
        />
        <StatCard 
          title="Today's Revenue" 
          value={`₹${stats?.todayRevenue?.toLocaleString() || 0}`} 
          icon={IndianRupee} 
          colorClass="bg-emerald-100 text-emerald-600" 
        />
        <StatCard 
          title="Active Orders" 
          value={stats?.activeOrders || 0} 
          icon={Activity} 
          colorClass="bg-accent text-yellow-600" 
        />
        <StatCard 
          title="Pending Tokens" 
          value={stats?.pendingTokens || 0} 
          icon={Clock} 
          colorClass="bg-orange-100 text-orange-600" 
        />
      </div>

      {/* Secondary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Avg. Order Value" 
          value={`₹${stats?.averageOrderValue || 0}`} 
          icon={TrendingUp} 
          colorClass="bg-indigo-100 text-indigo-600" 
        />
        <StatCard 
          title="Top Product" 
          value={stats?.topSellingProduct?.quantity ? `${stats.topSellingProduct.quantity}x` : '0x'} 
          subtitle={stats?.topSellingProduct?.name || 'No sales yet'}
          icon={Award} 
          colorClass="bg-purple-100 text-purple-600" 
        />
        <StatCard 
          title="Top Combo" 
          value={stats?.topSellingCombo?.quantity ? `${stats.topSellingCombo.quantity}x` : '0x'} 
          subtitle={stats?.topSellingCombo?.name || 'No combo sales yet'}
          icon={Package} 
          colorClass="bg-pink-100 text-pink-600" 
        />
        <StatCard 
          title="Low Stock Items" 
          value={stats?.lowStockItems || 0} 
          icon={AlertTriangle} 
          colorClass="bg-red-100 text-red-600" 
        />
      </div>

      <div className="space-y-8">
        {/* Recent Orders Table */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-secondary">Recent Orders</h2>
          </div>
          <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface/50 text-secondary text-sm">
                    <th className="p-4 font-bold border-b border-border">Token/Order</th>
                    <th className="p-4 font-bold border-b border-border">Customer</th>
                    <th className="p-4 font-bold border-b border-border">Amount</th>
                    <th className="p-4 font-bold border-b border-border">Status</th>
                    <th className="p-4 font-bold border-b border-border">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentOrders?.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-textLight">No recent orders found.</td>
                    </tr>
                  ) : (
                    stats?.recentOrders?.map(order => (
                      <tr key={order.id} className="border-b border-border/50 hover:bg-gray-50 transition-colors">
                        <td className="p-4">
                          {order.token?.tokenNumber ? (
                            <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 font-bold rounded-full border border-orange-200">
                              T-{order.token.tokenNumber}
                            </span>
                          ) : order.tokenNumber ? (
                            <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 font-bold rounded-full border border-orange-200">
                              T-{order.tokenNumber}
                            </span>
                          ) : (
                            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 font-bold rounded-full border border-blue-200 text-xs">
                              {order.orderNumber}
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-sm font-medium text-secondary">
                          {order.creator?.name || 'Walk-in Customer'}
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-primary">₹{Number(order.netAmount).toFixed(2)}</div>
                          <div className="mt-1">
                            {(() => {
                              const pm = order.payment?.paymentMethod || order.paymentMethod;
                              if (pm === 'Cash') return <span className="inline-block px-2 py-0.5 bg-green-100 text-green-700 font-bold text-[10px] rounded border border-green-200">Cash</span>;
                              if (pm === 'UPI') return <span className="inline-block px-2 py-0.5 bg-purple-100 text-purple-700 font-bold text-[10px] rounded border border-purple-200">UPI</span>;
                              if (pm === 'Card') return <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-700 font-bold text-[10px] rounded border border-blue-200">Card</span>;
                              if (pm === 'Wallet') return <span className="inline-block px-2 py-0.5 bg-orange-100 text-orange-700 font-bold text-[10px] rounded border border-orange-200">Wallet</span>;
                              return <span className="text-xs text-textLight">{pm || 'Pending'}</span>;
                            })()}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                            order.status === 'Completed' ? 'bg-green-100 text-green-700 border-green-200' :
                            order.status === 'Ready' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                            order.status === 'Preparing' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                            order.status === 'Accepted' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                            order.status === 'Pending' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                            (order.status === 'Cancelled' || order.status === 'Rejected') ? 'bg-red-100 text-red-700 border-red-200' :
                            'bg-gray-100 text-gray-700 border-gray-200'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-textLight font-medium">
                          {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Dashboards bottom area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-secondary">Live Token Overview</h2>
            </div>
            <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden p-6">
               <TokenQueue />
            </div>
          </div>
          <div className="lg:col-span-1 space-y-6 h-[600px]">
             <KitchenAlertsWidget />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
