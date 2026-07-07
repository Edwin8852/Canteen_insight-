import React from 'react';
import { ChefHat, Clock, CheckCircle } from 'lucide-react';

const ProductionStatusCard = ({ summary }) => {
  const total = (summary?.preparing || 0) + (summary?.cooking || 0) + (summary?.ready || 0);

  const getPercentage = (value) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <ChefHat size={20} className="text-primary" />
          Production Status
        </h3>
      </div>

      {summary ? (
        <div className="space-y-5">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-semibold text-secondary flex items-center gap-2">
                <Clock size={16} className="text-yellow-500" />
                Preparing
              </span>
              <span className="text-sm font-bold text-textLight">{summary.preparing || 0}</span>
            </div>
            <div className="w-full bg-surface rounded-full h-2">
              <div 
                className="bg-yellow-500 h-2 rounded-full transition-all duration-1000" 
                style={{ width: `${getPercentage(summary.preparing)}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-semibold text-secondary flex items-center gap-2">
                <ChefHat size={16} className="text-orange-500" />
                Cooking
              </span>
              <span className="text-sm font-bold text-textLight">{summary.cooking || 0}</span>
            </div>
            <div className="w-full bg-surface rounded-full h-2">
              <div 
                className="bg-orange-500 h-2 rounded-full transition-all duration-1000" 
                style={{ width: `${getPercentage(summary.cooking)}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-semibold text-secondary flex items-center gap-2">
                <CheckCircle size={16} className="text-green-500" />
                Ready
              </span>
              <span className="text-sm font-bold text-textLight">{summary.ready || 0}</span>
            </div>
            <div className="w-full bg-surface rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-1000" 
                style={{ width: `${getPercentage(summary.ready)}%` }}
              ></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-48 text-textLight text-sm">
          No production data available
        </div>
      )}
    </div>
  );
};

export default ProductionStatusCard;
