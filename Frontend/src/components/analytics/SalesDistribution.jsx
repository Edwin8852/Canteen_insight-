import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { analyticsService } from '../../services/analytics.service';
import { useAnalytics } from '../../contexts/AnalyticsContext';

const COLORS = ['#F15A37', '#0F202D', '#EBA81F', '#4ADE80', '#A78BFA'];

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-2xl shadow-lg border border-border">
        <p className="text-secondary font-bold text-sm mb-1">{payload[0].name}</p>
        <p className="text-textLight text-xs font-medium">Revenue: <span className="text-secondary font-bold">₹{payload[0].value.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></p>
        <p className="text-textLight text-xs font-medium">Units Sold: <span className="text-secondary font-bold">{payload[0].payload.units}</span></p>
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-2xl shadow-lg border border-border">
        <p className="text-secondary font-bold text-sm mb-1">{payload[0].payload.name}</p>
        <p className="text-textLight text-xs font-medium">Sold: <span className="text-secondary font-bold">{payload[0].value} units</span></p>
        <p className="text-textLight text-xs font-medium">Revenue: <span className="text-secondary font-bold">₹{payload[0].payload.revenue.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></p>
      </div>
    );
  }
  return null;
};

const SalesDistribution = () => {
  const { dateRange } = useAnalytics();

  const { data: catData, isLoading: isLoadingCat } = useQuery({
    queryKey: ['analytics_categories', dateRange],
    queryFn: () => analyticsService.getCategoryDistribution(dateRange),
    staleTime: 60000
  });

  const { data: salesData, isLoading: isLoadingSales } = useQuery({
    queryKey: ['analytics_sales', dateRange],
    queryFn: () => analyticsService.getSalesAnalytics(dateRange),
    staleTime: 60000
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-border lg:col-span-1">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-secondary">Category Distribution</h2>
          <p className="text-textLight text-sm font-medium">Revenue by product category</p>
        </div>
        
        <div className="h-[250px] w-full relative">
          {isLoadingCat ? (
            <div className="w-full h-full bg-surface rounded-full animate-pulse mx-auto" style={{ width: '200px', height: '200px' }}></div>
          ) : catData && catData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={catData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  nameKey="category"
                  stroke="none"
                >
                  {catData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-textLight font-medium text-sm">No data</div>
          )}
        </div>
        
        {!isLoadingCat && catData && catData.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {catData.map((entry, index) => (
              <div key={index} className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                {entry.category}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-border lg:col-span-2">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-secondary">Top Selling Products</h2>
          <p className="text-textLight text-sm font-medium">Highest volume items</p>
        </div>

        <div className="h-[280px] w-full">
          {isLoadingSales ? (
            <div className="w-full h-full bg-surface rounded-xl animate-pulse"></div>
          ) : salesData?.topProducts && salesData.topProducts.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData.topProducts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 11, fontWeight: 600 }}
                  tickFormatter={(val) => val.length > 12 ? val.substring(0, 12) + '...' : val}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }}
                  dx={-10}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: '#FDF3E7' }} />
                <Bar dataKey="sold" fill="#0F202D" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-textLight font-medium">No sales data</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesDistribution;
