import React from 'react';

const PaymentCard = ({ title, amount, percentage, description, icon: Icon, colorClass, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-border animate-pulse">
        <div className="flex justify-between items-start">
          <div className="space-y-3 w-full">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          </div>
          <div className="w-12 h-12 bg-gray-100 rounded-xl"></div>
        </div>
        <div className="mt-4 h-3 bg-gray-200 rounded w-2/3"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-pointer group">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-textLight font-semibold text-sm mb-1 uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold text-secondary">{amount}</h3>
        </div>
        <div className={`p-3 rounded-xl transition-colors ${colorClass.bg} ${colorClass.text} group-hover:scale-110 duration-300`}>
          <Icon size={24} />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        {percentage && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            percentage.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {percentage}
          </span>
        )}
        <p className="text-textLight text-xs font-medium">{description}</p>
      </div>
    </div>
  );
};

export default PaymentCard;
