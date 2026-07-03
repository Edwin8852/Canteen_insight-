import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  IndianRupee, 
  ShoppingCart, 
  Package, 
  AlertTriangle, 
  UtensilsCrossed,
  PlusCircle,
  Tag,
  Ticket
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

import { dashboardService } from '../../services/dashboard.service';
import DashboardCard from '../../components/dashboard/DashboardCard';
import ChartCard from '../../components/dashboard/ChartCard';
import DataTable from '../../components/dashboard/DataTable';
import NotificationPanel from '../../components/dashboard/NotificationPanel';
import AIInsightCard from '../../components/dashboard/AIInsightCard';
import QuickActionCard from '../../components/dashboard/QuickActionCard';

const Dashboard = () => {
  // Fetch Data using React Query
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardService.getStats
  });

  const { data: sales } = useQuery({
    queryKey: ['dashboardSales'],
    queryFn: dashboardService.getSalesSummary
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['recentOrders'],
    queryFn: dashboardService.getRecentOrders
  });

  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: dashboardService.getNotifications
  });

  const { data: insights } = useQuery({
    queryKey: ['aiInsights'],
    queryFn: dashboardService.getAIInsights
  });

  if (statsLoading) {
    return <div className="flex h-full items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  const orderColumns = [
    { header: 'Order ID', accessor: 'orderNumber' },
    { header: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString() },
    { header: 'Amount', render: (row) => `₹${parseFloat(row.netAmount).toFixed(2)}` },
    { header: 'Status', render: (row) => (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
        row.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
      }`}>
        {row.status}
      </span>
    )}
  ];

  return (
    <div className="space-y-6 pb-10">
      
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Dashboard Overview</h1>
          <p className="text-textLight">Here's what's happening at your canteen today.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <QuickActionCard title="New Order" icon={PlusCircle} to="/admin/orders" colorClass="bg-primary" />
          <QuickActionCard title="Manage Stock" icon={Package} to="/admin/inventory" colorClass="bg-accent" />
        </div>
      </div>

      {/* 2. KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard 
          title="Today's Revenue" 
          value={`₹${stats?.todayRevenue || 0}`}
          icon={IndianRupee} 
          colorClass="bg-green-500" 
          trend={12.5}
        />
        <DashboardCard 
          title="Today's Orders" 
          value={stats?.todayOrders || 0}
          icon={ShoppingCart} 
          colorClass="bg-blue-500" 
          trend={5.2}
        />
        <DashboardCard 
          title="Low Stock Items" 
          value={stats?.lowStockCount || 0}
          subtitle="Requires immediate attention"
          icon={AlertTriangle} 
          colorClass="bg-red-500" 
        />
        <DashboardCard 
          title="Active Combos" 
          value={stats?.activeCombos || 0}
          subtitle="Currently running offers"
          icon={UtensilsCrossed} 
          colorClass="bg-accent" 
        />
      </div>

      {/* 3. Main Content Grid (Charts & AI) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Chart (Takes up 2 columns on large screens) */}
        <div className="lg:col-span-2">
          <ChartCard title="Weekly Sales Analytics" subtitle="Revenue generated over the last 7 days">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sales?.chartData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EB5D3B" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#EB5D3B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9CFB0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#5D6161'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#5D6161'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#0E222C', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#EB5D3B" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* AI Insights Card */}
        <div className="lg:col-span-1 flex flex-col">
          <AIInsightCard insights={insights} />
        </div>
      </div>

      {/* 4. Bottom Grid (Data Table & Notifications) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Orders Table */}
        <div className="lg:col-span-2">
          <DataTable 
            title="Recent Orders" 
            columns={orderColumns} 
            data={recentOrders || []} 
            emptyMessage="No orders found for today."
          />
        </div>

        {/* Notifications Sidebar */}
        <div className="lg:col-span-1 h-[400px]">
          <NotificationPanel notifications={notifications || []} />
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
