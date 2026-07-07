import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Package, CreditCard, Banknote, Wallet } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { analyticsService } from '../../services/analytics.service';
import { useAnalytics } from '../../contexts/AnalyticsContext';

const COLORS = ['#4ADE80', '#F15A37', '#A78BFA'];
const PAY_ICONS = {
  Cash: <Banknote size={16} />,
  Card: <CreditCard size={16} />,
  UPI: <Wallet size={16} />
};

const CustomPayTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-xl shadow-lg border border-border">
        <p className="text-secondary font-bold text-sm">{payload[0].name}</p>
        <p className="text-textLight text-xs font-medium">₹{payload[0].value.toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
      </div>
    );
  }
  return null;
};

const PaymentTokenAnalytics = () => {
  const { dateRange } = useAnalytics();

  const { data: inventory, isLoading: isInvLoading } = useQuery({
    queryKey: ['analytics_inventory'],
    queryFn: () => analyticsService.getInventoryIntelligence(),
    staleTime: 60000
  });

  const { data: payments, isLoading: isPayLoading } = useQuery({
    queryKey: ['analytics_payments', dateRange],
    queryFn: () => analyticsService.getPaymentAnalytics(dateRange),
    staleTime: 60000
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      
      {/* Inventory Intelligence */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-border">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-secondary">Inventory Intelligence</h2>
            <p className="text-textLight text-sm font-medium">Low stock alerts & consumption</p>
          </div>
          <div className="p-3 bg-red-50 text-red-500 rounded-2xl">
            <AlertTriangle size={24} />
          </div>
        </div>

        {isInvLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-surface rounded-2xl w-full"></div>)}
          </div>
        ) : inventory?.items?.length > 0 ? (
          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
            {inventory.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-surface hover:bg-orange-50/50 rounded-2xl border border-transparent transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-xl shadow-sm text-textLight">
                    <Package size={18} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-secondary">{item.productName || 'Unknown Item'}</h4>
                    <p className="text-xs font-medium text-textLight">{item.categoryName || 'General'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 bg-red-100 text-red-600 rounded-lg text-xs font-bold mb-1">
                    {item.stockQuantity} Left
                  </span>
                  <p className="text-xs font-medium text-textLight">Min: {item.minimumStockLevel}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-textLight">
            <Package size={40} className="opacity-20 mb-3" />
            <p className="font-medium">All stock levels are healthy.</p>
          </div>
        )}
      </div>

      {/* Payment Analytics */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-border">
        <div className="mb-2">
          <h2 className="text-xl font-bold text-secondary">Payment Analytics</h2>
          <p className="text-textLight text-sm font-medium">Revenue by payment method</p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 h-[250px]">
          <div className="flex-1 w-full h-full relative">
            {isPayLoading ? (
              <div className="w-40 h-40 bg-surface rounded-full animate-pulse mx-auto mt-4"></div>
            ) : payments && payments.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={payments}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {payments.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomPayTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-textLight font-medium">No payment data</div>
            )}
          </div>

          <div className="flex-1 w-full space-y-3">
            {!isPayLoading && payments && payments.length > 0 && payments.map((pay, idx) => {
              const total = payments.reduce((acc, p) => acc + p.value, 0);
              const percent = ((pay.value / total) * 100).toFixed(1);
              return (
                <div key={idx} className="flex items-center justify-between p-3 rounded-2xl border border-border bg-surface/50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl text-white shadow-sm" style={{ backgroundColor: COLORS[idx % COLORS.length] }}>
                      {PAY_ICONS[pay.name] || <Banknote size={16} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-secondary">{pay.name}</h4>
                      <p className="text-xs font-medium text-textLight">{pay.count} txns</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-secondary">{percent}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};

export default PaymentTokenAnalytics;
