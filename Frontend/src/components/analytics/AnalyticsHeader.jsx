import React from 'react';
import { Calendar, Download, Printer, Share2 } from 'lucide-react';
import { useAnalytics } from '../../contexts/AnalyticsContext';

const AnalyticsHeader = () => {
  const { dateRange, setDateRange } = useAnalytics();

  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-border mb-6">
      <div>
        <h1 className="text-3xl font-extrabold text-secondary tracking-tight">Business Analytics</h1>
        <p className="text-textLight mt-1 font-medium text-sm">Real-time insights and AI predictions</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
        <div className="relative flex-1 lg:flex-none">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-textLight" size={18} />
          <select 
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="w-full lg:w-48 pl-10 pr-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer font-medium text-secondary appearance-none"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7Days">Last 7 Days</option>
            <option value="last30Days">Last 30 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="lastMonth">Last Month</option>
            <option value="thisYear">This Year</option>
          </select>
        </div>

        <button className="p-2.5 bg-surface hover:bg-orange-50 text-secondary hover:text-primary rounded-xl transition-colors border border-transparent hover:border-primary/20" title="Export PDF">
          <Download size={20} />
        </button>
        <button className="p-2.5 bg-surface hover:bg-orange-50 text-secondary hover:text-primary rounded-xl transition-colors border border-transparent hover:border-primary/20" title="Print Report">
          <Printer size={20} />
        </button>
        <button className="p-2.5 bg-surface hover:bg-orange-50 text-secondary hover:text-primary rounded-xl transition-colors border border-transparent hover:border-primary/20" title="Share">
          <Share2 size={20} />
        </button>
      </div>
    </div>
  );
};

export default AnalyticsHeader;
