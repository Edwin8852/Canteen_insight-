import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { 
  IndianRupee, 
  ShoppingCart, 
  Package, 
  AlertTriangle, 
  UtensilsCrossed,
  PlusCircle,
  FileText,
  Activity,
  Layers
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer 
} from 'recharts';

import { dashboardService } from '../../services/dashboard.service';
import DashboardCard from '../../components/dashboard/DashboardCard';
import ChartCard from '../../components/dashboard/ChartCard';
import DataTable from '../../components/dashboard/DataTable';
import NotificationPanel from '../../components/dashboard/NotificationPanel';
import AIInsightCard from '../../components/dashboard/AIInsightCard';
import QuickActionCard from '../../components/dashboard/QuickActionCard';
import TopProductsCard from '../../components/dashboard/TopProductsCard';
import TopCategoriesChart from '../../components/dashboard/TopCategoriesChart';
import PaymentSummaryCard from '../../components/dashboard/PaymentSummaryCard';
import ProductionStatusCard from '../../components/dashboard/ProductionStatusCard';
import InventoryStatusCard from '../../components/dashboard/InventoryStatusCard';
import ActiveCombosWidget from '../../components/dashboard/ActiveCombosWidget';
import LiveAlertsWidget from '../../components/dashboard/LiveAlertsWidget';
import KitchenAlertsWidget from '../../components/dashboard/KitchenAlertsWidget';
import DashboardSkeletons from '../../components/dashboard/DashboardSkeletons';

const Dashboard = () => {
  const pollingInterval = 15000;

  const { data: stats, isLoading: statsLoading, isError: statsError } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardService.getStats,
    refetchInterval: pollingInterval
  });

  const { data: sales, isLoading: salesLoading } = useQuery({
    queryKey: ['dashboardSales'],
    queryFn: dashboardService.getWeeklySales,
    refetchInterval: pollingInterval
  });

  const { data: recentOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ['recentOrders'],
    queryFn: dashboardService.getRecentOrders,
    refetchInterval: pollingInterval
  });

  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: dashboardService.getAlerts,
    refetchInterval: pollingInterval
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: dashboardService.getNotifications,
    refetchInterval: pollingInterval
  });

  const { data: topProducts, isLoading: topProductsLoading } = useQuery({
    queryKey: ['topProducts'],
    queryFn: dashboardService.getTopProducts,
    refetchInterval: pollingInterval
  });

  const { data: topCategories, isLoading: topCategoriesLoading } = useQuery({
    queryKey: ['topCategories'],
    queryFn: dashboardService.getTopCategories,
    refetchInterval: pollingInterval
  });

  const { data: paymentSummary, isLoading: paymentLoading } = useQuery({
    queryKey: ['paymentSummary'],
    queryFn: dashboardService.getPaymentSummary,
    refetchInterval: pollingInterval
  });

  const { data: productionSummary, isLoading: productionLoading } = useQuery({
    queryKey: ['productionSummary'],
    queryFn: dashboardService.getProductionSummary,
    refetchInterval: pollingInterval
  });

  const { data: inventorySummary, isLoading: inventoryLoading } = useQuery({
    queryKey: ['inventorySummary'],
    queryFn: dashboardService.getInventorySummary,
    refetchInterval: pollingInterval
  });

  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['aiInsights'],
    queryFn: dashboardService.getBusinessInsights,
    refetchInterval: pollingInterval
  });

  const { data: activeCombos, isLoading: combosLoading } = useQuery({
    queryKey: ['activeCombos'],
    queryFn: dashboardService.getActiveCombos,
    refetchInterval: pollingInterval
  });

  const isLoading = statsLoading || salesLoading || ordersLoading || alertsLoading || 
                    notificationsLoading || topProductsLoading || topCategoriesLoading || 
                    paymentLoading || productionLoading || inventoryLoading || insightsLoading || combosLoading;

  if (isLoading) {
    return <DashboardSkeletons />;
  }

  if (statsError) {
    return (
      <div className="flex flex-col h-[50vh] items-center justify-center space-y-4">
        <AlertTriangle size={64} className="text-red-500 opacity-50" />
        <h2 className="text-2xl font-bold text-secondary">Unable to load dashboard</h2>
        <p className="text-textLight">Please check your backend connection.</p>
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-orangeDark transition-colors">
          Retry
        </button>
      </div>
    );
  }

  const orderColumns = [
    { header: 'Order ID', accessor: 'id', render: (row) => row.id.substring(0, 8).toUpperCase() },
    { header: 'Customer', accessor: 'customer', render: (row) => row.customer ? row.customer.name : 'Walk-in' },
    { header: 'Amount', render: (row) => `₹${parseFloat(row.netAmount).toFixed(2)}` },
    { header: 'Status', render: (row) => (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
        row.status === 'Completed' || row.status === 'Delivered' ? 'bg-green-100 text-green-700' : 
        row.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
        row.status === 'Cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
      }`}>
        {row.status}
      </span>
    )},
    { header: 'Time', render: (row) => new Date(row.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ];

  return (
    <div className="space-y-6 pb-10">
      
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Control Panel</h1>
          <p className="text-textLight">Live ERP command center updating every 15s.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <QuickActionCard title="New Order" icon={PlusCircle} to="/admin/orders" colorClass="bg-primary" />
          <QuickActionCard title="Add Product" icon={Package} to="/admin/products" colorClass="bg-accent" />
          <QuickActionCard title="Sales Report" icon={FileText} to="/admin/reports" colorClass="bg-green-600" />
        </div>
      </div>

      {/* 2. KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/admin/sales" className="block transform transition-transform hover:-translate-y-1">
          <DashboardCard 
            title="Today's Revenue" 
            value={`₹${stats?.todayRevenue || 0}`}
            icon={IndianRupee} 
            colorClass="bg-green-500" 
            trend={0}
          />
        </Link>
        <Link to="/admin/orders" className="block transform transition-transform hover:-translate-y-1">
          <DashboardCard 
            title="Today's Orders" 
            value={stats?.todayOrders || 0}
            icon={ShoppingCart} 
            colorClass="bg-blue-500" 
            trend={0}
          />
        </Link>
        <Link to="/admin/inventory" className="block transform transition-transform hover:-translate-y-1">
          <DashboardCard 
            title="Low Stock Items" 
            value={stats?.lowStockCount || 0}
            subtitle="Requires immediate attention"
            icon={AlertTriangle} 
            colorClass={stats?.lowStockCount > 0 ? "bg-red-500" : "bg-green-500"} 
          />
        </Link>
        <Link to="/admin/combos" className="block transform transition-transform hover:-translate-y-1">
          <DashboardCard 
            title="Active Combos" 
            value={stats?.activeCombos || 0}
            subtitle="Currently running offers"
            icon={UtensilsCrossed} 
            colorClass="bg-accent" 
          />
        </Link>
      </div>

      {/* 3. Main Content Grid (Charts & AI) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Chart (Takes up 2 columns) */}
        <div className="lg:col-span-2 flex flex-col">
          <ChartCard title="Weekly Sales Analytics" subtitle="Revenue generated over the last 7 days">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={sales || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EB5D3B" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#EB5D3B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9CFB0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#5D6161'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#5D6161'}} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#0E222C', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#EB5D3B" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* AI Insights Card */}
        <div className="lg:col-span-1 flex flex-col">
          <AIInsightCard insights={insights || []} />
        </div>
      </div>

      {/* 4. Active Combos & Status Summaries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col">
          <ActiveCombosWidget combos={activeCombos || []} />
        </div>
        <div className="lg:col-span-1 flex flex-col gap-6">
          <PaymentSummaryCard summary={paymentSummary} />
          <InventoryStatusCard summary={inventorySummary} />
        </div>
      </div>

      {/* 5. Production & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 flex flex-col">
          <ProductionStatusCard summary={productionSummary} />
        </div>
        <div className="lg:col-span-1 flex flex-col">
          <TopCategoriesChart categories={topCategories || []} />
        </div>
        <div className="lg:col-span-1 flex flex-col">
          <TopProductsCard products={topProducts || []} />
        </div>
      </div>

      {/* 6. Bottom Grid (Recent Orders, Live Alerts, Kitchen Alerts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <DataTable 
            title="Recent Orders" 
            columns={orderColumns} 
            data={recentOrders || []} 
            emptyMessage="No orders found."
          />
        </div>
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="h-[450px]">
            <LiveAlertsWidget alerts={alerts || []} />
          </div>
          <div className="h-[400px]">
            <KitchenAlertsWidget />
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
