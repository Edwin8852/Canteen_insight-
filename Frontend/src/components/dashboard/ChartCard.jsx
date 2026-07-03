import React from 'react';

const ChartCard = ({ title, children, subtitle }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-border flex flex-col h-full">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-secondary">{title}</h3>
        {subtitle && <p className="text-sm text-textLight mt-1">{subtitle}</p>}
      </div>
      <div className="flex-1 w-full min-h-[300px]">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
