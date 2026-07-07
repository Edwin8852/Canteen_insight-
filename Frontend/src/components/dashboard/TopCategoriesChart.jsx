import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';

const COLORS = ['#EB5D3B', '#111827', '#FBBF24', '#34D399', '#3B82F6'];

const TopCategoriesChart = ({ categories }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <PieChartIcon size={20} className="text-primary" />
          Top Categories
        </h3>
      </div>
      
      <div className="flex-1 w-full min-h-[250px]">
        {categories && categories.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categories}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categories.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ color: '#111827', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-textLight text-sm">
            No category data available
          </div>
        )}
      </div>
    </div>
  );
};

export default TopCategoriesChart;
