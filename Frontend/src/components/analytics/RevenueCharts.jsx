import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyticsService } from '../../services/analytics.service';
import { useAnalytics } from '../../contexts/AnalyticsContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-2xl shadow-lg border border-border">
        <p className="text-textLight font-semibold text-xs uppercase tracking-wider mb-1">{new Date(label).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
        <p className="text-secondary font-bold text-lg">
          ₹{payload[0].value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

const RevenueCharts = () => {
  const { dateRange } = useAnalytics();

  const { data, isLoading } = useQuery({
    queryKey: ['analytics_revenue', dateRange],
    queryFn: () => analyticsService.getRevenueAnalytics(dateRange),
    staleTime: 60000
  });

  if (isLoading) {
    return <div className="h-[400px] bg-surface rounded-3xl animate-pulse mb-6"></div>;
  }

  const hasData = data && data.length > 0;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-border mb-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-secondary">Revenue Trend</h2>
        <p className="text-textLight text-sm font-medium">Daily revenue over the selected period</p>
      </div>

      <div className="h-[350px] w-full">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F15A37" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#F15A37" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }}
                tickFormatter={(str) => new Date(str).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }}
                tickFormatter={(val) => `₹${val > 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                dx={-10}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#F15A37" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
                activeDot={{ r: 6, strokeWidth: 0, fill: '#F15A37' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-textLight font-medium">
            No revenue data available for this period.
          </div>
        )}
      </div>
    </div>
  );
};

export default RevenueCharts;
