import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { CheckCircle, Clock, Banknote, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const StaffPayments = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('Pending');

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['staffPayments'],
    queryFn: async () => {
      const response = await api.get('/payments');
      return response.data.data;
    }
  });

  const collectCashMutation = useMutation({
    mutationFn: async (payment) => {
      // Simulate updating the payment status to Paid
      const payload = {
        orderId: payment.orderId,
        paymentMethod: payment.paymentMethod,
        status: 'Paid',
        transactionId: `CASH-${Date.now()}`
      };
      const response = await api.post('/payments/process', payload);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Cash collected and payment marked as PAID');
      queryClient.invalidateQueries(['staffPayments', 'staffOrders']);
    },
    onError: (error) => {
      toast.error('Failed to collect cash');
    }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  const filteredPayments = payments.filter(p => p.status === activeTab);

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-secondary">Payment Collection</h1>
        <p className="text-textLight mt-1">Manage cash payments at the counter.</p>
      </div>

      <div className="flex gap-4 border-b border-border">
        {['Pending', 'Paid', 'Failed'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-bold text-sm transition-colors border-b-2 ${
              activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-textLight hover:text-secondary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPayments.map(payment => (
          <div key={payment.id} className="bg-white rounded-3xl p-6 shadow-sm border border-border flex flex-col justify-between h-full">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-bold text-textLight">ID: {payment.id.split('-')[0].toUpperCase()}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  payment.status === 'Pending' ? 'bg-orange-100 text-orange-700' :
                  payment.status === 'Paid' ? 'bg-green-100 text-green-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {payment.status}
                </span>
              </div>
              
              <div className="flex items-center gap-2 mb-2">
                <Banknote className="text-secondary" size={20} />
                <span className="font-bold text-secondary text-lg">{payment.paymentMethod}</span>
              </div>
              <p className="text-3xl font-extrabold text-primary mb-6">₹{payment.amount}</p>
            </div>
            
            {payment.status === 'Pending' && payment.paymentMethod === 'Cash' && (
              <button
                onClick={() => collectCashMutation.mutate(payment)}
                disabled={collectCashMutation.isPending}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {collectCashMutation.isPending && collectCashMutation.variables?.id === payment.id ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <CheckCircle size={20} /> Collect Cash
                  </>
                )}
              </button>
            )}

            {payment.status === 'Paid' && (
              <div className="w-full bg-green-50 text-green-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 border border-green-200">
                <CheckCircle size={20} /> Payment Completed
              </div>
            )}
          </div>
        ))}

        {filteredPayments.length === 0 && (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-border flex flex-col items-center">
            <Clock size={48} className="text-textLight mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-secondary mb-2">No {activeTab.toLowerCase()} payments</h3>
            <p className="text-textLight">There are currently no payments in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffPayments;
