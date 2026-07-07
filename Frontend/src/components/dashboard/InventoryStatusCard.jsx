import React from 'react';
import { Package, AlertCircle, XCircle } from 'lucide-react';

const InventoryStatusCard = ({ summary }) => {
  const total = summary?.total || 1;

  const getPercentage = (value) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <Package size={20} className="text-primary" />
          Inventory Status
        </h3>
      </div>

      {summary ? (
        <div className="flex-1 flex flex-col justify-center space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-secondary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span> Healthy
            </span>
            <span className="text-sm font-bold text-textLight">{summary.healthy || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-secondary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500"></span> Low
            </span>
            <span className="text-sm font-bold text-textLight">{summary.low || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-secondary flex items-center gap-2">
              <AlertCircle size={14} className="text-orange-500" /> Critical
            </span>
            <span className="text-sm font-bold text-orange-600">{summary.critical || 0}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-secondary flex items-center gap-2">
              <XCircle size={14} className="text-red-500" /> Out of Stock
            </span>
            <span className="text-sm font-bold text-red-600">{summary.outOfStock || 0}</span>
          </div>

          <div className="w-full flex h-2 rounded-full overflow-hidden mt-2">
            <div className="bg-green-500" style={{ width: `${getPercentage(summary.healthy)}%` }}></div>
            <div className="bg-yellow-500" style={{ width: `${getPercentage(summary.low)}%` }}></div>
            <div className="bg-orange-500" style={{ width: `${getPercentage(summary.critical)}%` }}></div>
            <div className="bg-red-500" style={{ width: `${getPercentage(summary.outOfStock)}%` }}></div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center flex-1 text-textLight text-sm">
          No inventory data available
        </div>
      )}
    </div>
  );
};

export default InventoryStatusCard;
