import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { CreditCard, Banknote, QrCode, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import PaymentModal from '../../components/payment/PaymentModal';
import ReceiptModal from '../../components/payment/ReceiptModal';

const CustomerPayment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const orderId = location.state?.orderId;
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);

  const UPI_ID = "bgmkingedwin8486w@okhdfcbank";
  const PAYEE_NAME = "Edwin";

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const response = await api.get(`/orders/${orderId}`);
      return response.data.data.order;
    },
    enabled: !!orderId
  });

  const paymentMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await api.post('/payments/process', payload);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success('Payment successful!');
      queryClient.invalidateQueries(['customerDashboard', 'customerOrders', 'tokens']);
      
      // Open receipt modal instead of immediate navigation
      setIsReceiptModalOpen(true);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Payment failed');
    }
  });

  if (!orderId) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold text-secondary mb-4">No order found</h2>
        <button onClick={() => navigate('/customer/menu')} className="bg-primary text-white font-bold py-3 px-8 rounded-xl">Go to Menu</button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  const handlePayment = (e) => {
    e.preventDefault();

    if (paymentMethod === 'UPI') {
      setIsPaymentModalOpen(true);
      return;
    }

    const payload = {
      orderId: order.id,
      paymentMethod: paymentMethod,
      status: paymentMethod === 'Cash' ? 'Pending' : 'Paid',
      transactionId: paymentMethod === 'Cash' ? null : `TXN${Date.now()}`
    };

    setPaymentDetails(payload);
    paymentMutation.mutate(payload);
  };

  const handleUPIPaymentSuccess = (transactionId) => {
    const payload = {
      orderId: order.id,
      paymentMethod: 'UPI',
      status: 'Paid',
      transactionId: transactionId
    };
    
    setPaymentDetails(payload);
    setIsPaymentModalOpen(false);
    paymentMutation.mutate(payload);
  };

  const handleReceiptClose = () => {
    setIsReceiptModalOpen(false);
    navigate('/customer/track-token');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">Complete Payment</h1>
        <p className="text-textLight">Order #{order?.orderNumber}</p>
        <p className="text-4xl font-extrabold text-primary mt-4">₹{order?.netAmount}</p>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-border">
        <h3 className="text-xl font-bold text-secondary mb-6">Select Payment Method</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button 
            onClick={() => setPaymentMethod('UPI')}
            className={`p-6 rounded-2xl border-2 font-bold flex flex-col items-center gap-3 transition-all ${
              paymentMethod === 'UPI' ? 'border-primary bg-orange-50 text-primary scale-[1.02] shadow-md' : 'border-border text-secondary hover:border-primary/30'
            }`}
          >
            <QrCode size={32} />
            UPI
          </button>
          <button 
            onClick={() => setPaymentMethod('Card')}
            className={`p-6 rounded-2xl border-2 font-bold flex flex-col items-center gap-3 transition-all ${
              paymentMethod === 'Card' ? 'border-primary bg-orange-50 text-primary scale-[1.02] shadow-md' : 'border-border text-secondary hover:border-primary/30'
            }`}
          >
            <CreditCard size={32} />
            Credit / Debit Card
          </button>
          <button 
            onClick={() => setPaymentMethod('Cash')}
            className={`p-6 rounded-2xl border-2 font-bold flex flex-col items-center gap-3 transition-all ${
              paymentMethod === 'Cash' ? 'border-primary bg-orange-50 text-primary scale-[1.02] shadow-md' : 'border-border text-secondary hover:border-primary/30'
            }`}
          >
            <Banknote size={32} />
            Cash on Counter
          </button>
        </div>

        <form onSubmit={handlePayment} className="bg-surface rounded-2xl p-6 border border-border">
          {paymentMethod === 'UPI' && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-primary shadow-sm">
                <QrCode size={40} />
              </div>
              <h4 className="font-bold text-xl text-secondary mb-2">Pay via UPI</h4>
              <p className="text-textLight">Click 'Proceed' to view the QR code and complete your payment securely.</p>
            </div>
          )}

          {paymentMethod === 'Card' && (
            <div className="space-y-4 max-w-md mx-auto">
              <div>
                <label className="block text-sm font-bold text-secondary mb-1">Card Number</label>
                <input type="text" placeholder="0000 0000 0000 0000" className="w-full p-3 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-secondary mb-1">Expiry</label>
                  <input type="text" placeholder="MM/YY" className="w-full p-3 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-secondary mb-1">CVV</label>
                  <input type="text" placeholder="123" className="w-full p-3 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-secondary mb-1">Card Holder Name</label>
                <input type="text" placeholder="John Doe" className="w-full p-3 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none" required />
              </div>
            </div>
          )}

          {paymentMethod === 'Cash' && (
            <div className="text-center py-8 max-w-sm mx-auto">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-green-500 shadow-sm">
                <Banknote size={40} />
              </div>
              <h4 className="font-bold text-xl text-secondary mb-2">Pay at Counter</h4>
              <p className="text-textLight">Your order will be confirmed once staff collects the cash at the counter.</p>
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <button
              type="submit"
              disabled={paymentMutation.isPending}
              className="w-full max-w-md bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-transform hover:-translate-y-1 disabled:opacity-50"
            >
              {paymentMutation.isPending ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <>
                  {paymentMethod === 'Cash' ? 'Confirm Order' : `Pay ₹${order?.netAmount}`} <CheckCircle2 size={20} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
        order={order}
        onSuccess={handleUPIPaymentSuccess}
      />

      <ReceiptModal 
        isOpen={isReceiptModalOpen}
        onClose={handleReceiptClose}
        order={order}
        paymentDetails={paymentDetails}
      />
    </div>
  );
};

export default CustomerPayment;
