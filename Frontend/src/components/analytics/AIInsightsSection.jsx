import React from 'react';
import { Sparkles, BrainCircuit, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../../services/analytics.service';
import { useAnalytics } from '../../contexts/AnalyticsContext';

const InsightItem = ({ icon: Icon, title, description, type }) => {
  const colors = {
    success: 'bg-green-50 text-green-600 border-green-100',
    warning: 'bg-orange-50 text-orange-600 border-orange-100',
    info: 'bg-blue-50 text-blue-600 border-blue-100',
    primary: 'bg-orange-50/50 text-primary border-primary/20'
  };

  return (
    <div className={`p-4 rounded-2xl border ${colors[type]} flex items-start gap-4`}>
      <div className={`p-2 rounded-xl bg-white shadow-sm`}>
        <Icon size={20} />
      </div>
      <div>
        <h4 className="font-bold mb-1">{title}</h4>
        <p className="text-sm opacity-90 font-medium">{description}</p>
      </div>
    </div>
  );
};

const AIInsightsSection = () => {
  const { dateRange } = useAnalytics();

  const { data, isLoading } = useQuery({
    queryKey: ['analytics_forecast', dateRange],
    queryFn: () => analyticsService.getForecast(dateRange),
    staleTime: 60000
  });

  if (isLoading || !data) return null;

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-border mb-6">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
        <div className="p-2 bg-gradient-to-br from-primary to-orangeDark rounded-xl text-white shadow-md shadow-primary/20">
          <BrainCircuit size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-secondary">AI Business Insights</h2>
          <p className="text-textLight text-sm font-medium">Smart recommendations based on current trends</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
          <Sparkles size={14} /> Confidence: {data.confidence}%
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-surface rounded-2xl border border-transparent">
          <p className="text-xs font-bold text-textLight uppercase tracking-wider mb-1">Tomorrow's Prediction</p>
          <p className="text-2xl font-extrabold text-secondary">₹{data.tomorrowRevenue.toLocaleString('en-IN', {minimumFractionDigits:2})}</p>
        </div>
        <div className="p-4 bg-surface rounded-2xl border border-transparent">
          <p className="text-xs font-bold text-textLight uppercase tracking-wider mb-1">Expected Orders</p>
          <p className="text-2xl font-extrabold text-secondary">{data.expectedOrders}</p>
        </div>
        <div className="p-4 bg-surface rounded-2xl border border-transparent lg:col-span-2">
          <p className="text-xs font-bold text-textLight uppercase tracking-wider mb-1">Predicted Busy Hours</p>
          <div className="flex gap-2 mt-2">
            {data.busyHours.map((h, i) => (
              <span key={i} className="px-3 py-1 bg-white border border-border rounded-lg text-sm font-bold text-secondary shadow-sm">
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.recommendations.map((rec, idx) => (
          <InsightItem 
            key={idx}
            icon={idx === 0 ? AlertCircle : idx === 1 ? TrendingUp : Clock}
            title={idx === 0 ? "Inventory Alert" : idx === 1 ? "Sales Opportunity" : "Operational Insight"}
            description={rec}
            type={idx === 0 ? "warning" : idx === 1 ? "success" : "primary"}
          />
        ))}
      </div>
    </div>
  );
};

export default AIInsightsSection;
