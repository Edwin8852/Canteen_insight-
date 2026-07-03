import React from 'react';

const DashboardCard = ({ title, value, subtitle, icon: Icon, colorClass, trend }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-shadow duration-300 group">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-textLight">{title}</p>
          <h3 className="text-2xl font-bold text-secondary mt-1">{value}</h3>
          
          {subtitle && (
            <p className="text-xs text-textLight mt-2">{subtitle}</p>
          )}
          
          {trend && (
            <p className={`text-xs mt-2 font-medium ${trend > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last week
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={colorClass.replace('bg-', 'text-')} size={24} />
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;
