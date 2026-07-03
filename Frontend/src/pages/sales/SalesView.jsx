import React from 'react';
import ChartCard from '../../components/dashboard/ChartCard';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

const SalesView = () => {
  const data = [
    { name: 'Jan', revenue: 4000, profit: 2400 },
    { name: 'Feb', revenue: 3000, profit: 1398 },
    { name: 'Mar', revenue: 2000, profit: 9800 },
    { name: 'Apr', revenue: 2780, profit: 3908 },
    { name: 'May', revenue: 1890, profit: 4800 },
    { name: 'Jun', revenue: 2390, profit: 3800 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">Sales Analytics</h1>
        <p className="text-textLight">Detailed view of revenue and profit margins.</p>
      </div>

      <div className="h-[400px]">
        <ChartCard title="Monthly Revenue vs Profit">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9CFB0" />
              <XAxis dataKey="name" tick={{fill: '#5D6161'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill: '#5D6161'}} axisLine={false} tickLine={false} />
              <Tooltip cursor={{fill: '#F4E5D4'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey="revenue" fill="#EB5D3B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" fill="#0E222C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

export default SalesView;
