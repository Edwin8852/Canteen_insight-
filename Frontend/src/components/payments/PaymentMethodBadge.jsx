import React from 'react';
import { Banknote, CreditCard, Smartphone, Wallet, CircleDollarSign } from 'lucide-react';

const PaymentMethodBadge = ({ method }) => {
  const getMethodConfig = () => {
    switch (method?.toLowerCase()) {
      case 'cash':
        return {
          bg: 'bg-emerald-50',
          text: 'text-emerald-700',
          border: 'border-emerald-200',
          Icon: Banknote
        };
      case 'upi':
        return {
          bg: 'bg-purple-50',
          text: 'text-purple-700',
          border: 'border-purple-200',
          Icon: Smartphone
        };
      case 'card':
        return {
          bg: 'bg-indigo-50',
          text: 'text-indigo-700',
          border: 'border-indigo-200',
          Icon: CreditCard
        };
      case 'wallet':
        return {
          bg: 'bg-pink-50',
          text: 'text-pink-700',
          border: 'border-pink-200',
          Icon: Wallet
        };
      default:
        return {
          bg: 'bg-gray-50',
          text: 'text-gray-700',
          border: 'border-gray-200',
          Icon: CircleDollarSign
        };
    }
  };

  const { bg, text, border, Icon } = getMethodConfig();

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border shadow-sm transition-all ${bg} ${text} ${border}`}>
      <Icon size={12} className="stroke-[2.5px]" />
      {method || 'Unknown'}
    </span>
  );
};

export default PaymentMethodBadge;
