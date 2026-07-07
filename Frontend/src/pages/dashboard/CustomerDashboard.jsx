import React from 'react';
import { Store, Loader2, ServerCrash } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getMyOrders } from '../../services/customer.service';

const CustomerDashboard = () => {
  const { data: orders = [], isLoading, isError } = useQuery({
    queryKey: ['myOrders'],
    queryFn: getMyOrders
  });

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm border border-border flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
        <Store size={40} />
      </div>
      <h1 className="text-3xl font-bold text-secondary mb-2">Customer Portal</h1>
      <p className="text-textLight max-w-lg mb-8">
        Connected to Backend via Axios!
      </p>
      
      {isLoading ? (
        <div className="flex items-center gap-2 text-textLight">
          <Loader2 className="animate-spin" size={24} />
          <span>Connecting to Customer API...</span>
        </div>
      ) : isError ? (
        <div className="flex items-center gap-2 text-red-500 bg-red-50 px-4 py-2 rounded-lg">
          <ServerCrash size={24} />
          <span>Backend Connection Failed</span>
        </div>
      ) : (
        <div className="w-full max-w-4xl bg-surface border border-border rounded-xl p-6 shadow-inner">
          <h3 className="text-xl font-semibold mb-4 text-left">Your Order History</h3>
          {orders.length === 0 ? (
            <p className="text-textLight">You have not placed any orders yet.</p>
          ) : (
            <p className="text-primary font-bold">You have {orders.length} past orders!</p>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
