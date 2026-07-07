import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, RefreshCcw, XCircle } from 'lucide-react';

const PaymentStatusBadge = ({ status }) => {
  const getBadgeConfig = () => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
        return {
          bg: 'bg-green-100',
          text: 'text-green-700',
          border: 'border-green-200',
          Icon: CheckCircle2
        };
      case 'pending':
        return {
          bg: 'bg-orange-100',
          text: 'text-orange-700',
          border: 'border-orange-200',
          Icon: Clock
        };
      case 'failed':
        return {
          bg: 'bg-red-100',
          text: 'text-red-700',
          border: 'border-red-200',
          Icon: AlertTriangle
        };
      case 'refunded':
        return {
          bg: 'bg-blue-100',
          text: 'text-blue-700',
          border: 'border-blue-200',
          Icon: RefreshCcw
        };
      case 'cancelled':
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          border: 'border-gray-200',
          Icon: XCircle
        };
    }
  };

  const { bg, text, border, Icon } = getBadgeConfig();

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${bg} ${text} ${border}`}>
      <Icon size={12} className="stroke-[2.5px]" />
      {status || 'Unknown'}
    </span>
  );
};

export default PaymentStatusBadge;
