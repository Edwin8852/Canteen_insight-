import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboard.service';
import AIInsightCard from '../../components/dashboard/AIInsightCard';
import ChartCard from '../../components/dashboard/ChartCard';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const AnalyticsView = () => {
  const { data: insights } = useQuery({
    queryKey: ['aiInsights'],
    queryFn: dashboardService.getAIInsights
  });

  const pieData = [
    { name: 'Beverages', value: 400 },
    { name: 'Snacks', value: 300 },
    { name: 'Meals', value: 300 },
  ];
  const COLORS = ['#EB5D3B', '#EBA81F', '#0E222C'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">AI Business Analytics</h1>
        <p className="text-textLight">Deep dive into predicted trends and demand.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AIInsightCard insights={insights} />
        
        <ChartCard title="Category Distribution" subtitle="Sales volume by product category">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

export default AnalyticsView;
