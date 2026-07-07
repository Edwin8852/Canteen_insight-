import React from 'react';
import { TrendingUp, TrendingDown, IndianRupee, ShoppingBag, Users, BadgeIndianRupee } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../../services/analytics.service';
import { useAnalytics } from '../../contexts/AnalyticsContext';

const KPICard = ({ title, current, previous, isCurrency = false, icon: Icon, colorClass }) => {
  const growth = previous === 0 ? 100 : ((current - previous) / previous) * 100;
  const isPositive = growth >= 0;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-border group hover:border-primary/30 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorClass}`}>
          <Icon size={24} />
        </div>
        <div className={`flex items-center gap-1 text-sm font-bold px-2.5 py-1 rounded-full ${isPositive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {Math.abs(growth).toFixed(1)}%
        </div>
      </div>
      <h3 className="text-textLight font-semibold text-sm uppercase tracking-wider mb-1">{title}</h3>
      <p className="text-3xl font-extrabold text-secondary">
        {isCurrency && '₹'}
        {isCurrency ? current.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : current.toLocaleString('en-IN')}
      </p>
      <p className="text-xs text-textLight mt-2 font-medium">
        vs {isCurrency && '₹'}{previous.toLocaleString('en-IN')} previous period
      </p>
    </div>
  );
};

const KPIGrid = () => {
  const { dateRange } = useAnalytics();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['analytics_kpis', dateRange],
    queryFn: () => analyticsService.getDashboardKPIs(dateRange),
    staleTime: 60000 // 1 min
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-border h-40 animate-pulse">
            <div className="w-12 h-12 bg-gray-200 rounded-2xl mb-4"></div>
            <div className="w-24 h-4 bg-gray-200 rounded mb-2"></div>
            <div className="w-32 h-8 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (isError || !data) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <KPICard 
        title="Total Revenue" 
        current={data.revenue.current} 
        previous={data.revenue.previous} 
        isCurrency={true} 
        icon={IndianRupee} 
        colorClass="bg-orange-50 text-primary" 
      />
      <KPICard 
        title="Total Orders" 
        current={data.orders.current} 
        previous={data.orders.previous} 
        icon={ShoppingBag} 
        colorClass="bg-blue-50 text-blue-500" 
      />
      <KPICard 
        title="Avg Order Value" 
        current={data.averageOrderValue} 
        previous={data.revenue.previous / (data.orders.previous || 1)} 
        isCurrency={true} 
        icon={BadgeIndianRupee} 
        colorClass="bg-green-50 text-green-500" 
      />
      <KPICard 
        title="Active Customers" 
        current={data.totalCustomers} 
        previous={Math.max(1, data.totalCustomers - 5)} // Simulation for previous unique customers
        icon={Users} 
        colorClass="bg-purple-50 text-purple-500" 
      />
    </div>
  );
};

export default KPIGrid;
