import React from 'react';
import { CreditCard, Wallet, IndianRupee, Landmark } from 'lucide-react';

const PaymentSummaryCard = ({ summary }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <CreditCard size={20} className="text-primary" />
          Payment Summary
        </h3>
      </div>
      
      {summary ? (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <IndianRupee size={20} />
            </div>
            <div>
              <p className="text-xs text-textLight">Cash</p>
              <p className="text-sm font-bold text-secondary">₹{summary.cash || 0}</p>
            </div>
          </div>
          <div className="bg-surface rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <Landmark size={20} />
            </div>
            <div>
              <p className="text-xs text-textLight">UPI</p>
              <p className="text-sm font-bold text-secondary">₹{summary.upi || 0}</p>
            </div>
          </div>
          <div className="bg-surface rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
              <CreditCard size={20} />
            </div>
            <div>
              <p className="text-xs text-textLight">Card</p>
              <p className="text-sm font-bold text-secondary">₹{summary.card || 0}</p>
            </div>
          </div>
          <div className="bg-surface rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
              <Wallet size={20} />
            </div>
            <div>
              <p className="text-xs text-textLight">Wallet</p>
              <p className="text-sm font-bold text-secondary">₹{summary.wallet || 0}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-24 text-textLight text-sm">
          No payment data available
        </div>
      )}
    </div>
  );
};

export default PaymentSummaryCard;
