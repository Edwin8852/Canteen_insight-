import React from 'react';

const StatCard = ({ icon: Icon, title, value, colorClass }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-5 flex items-start gap-4 transition-all duration-300 hover:shadow-md hover:-translate-y-1 group">
      <div className={`p-3 rounded-xl ${colorClass} transition-colors`}>
        <Icon size={24} className="opacity-80 group-hover:opacity-100" />
      </div>
      <div>
        <p className="text-sm font-medium text-textLight">{title}</p>
        <h3 className="text-2xl font-bold text-secondary mt-1">{value}</h3>
      </div>
    </div>
  );
};

export default StatCard;
