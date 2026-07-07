import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle, XCircle, Loader2, X, RefreshCw } from 'lucide-react';

const UPI_ID = "bgmkingedwin8486w@okhdfcbank";
const PAYEE_NAME = "Edwin";

const PaymentModal = ({ order, isOpen, onClose, onSuccess }) => {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [paymentStatus, setPaymentStatus] = useState('Waiting'); // Waiting, Processing, Success, Failed

  useEffect(() => {
    if (!isOpen) {
      setPaymentStatus('Waiting');
      setTimeLeft(300);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (paymentStatus === 'Waiting') {
            setPaymentStatus('Failed');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, paymentStatus]);

  if (!isOpen || !order) return null;

  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const seconds = (timeLeft % 60).toString().padStart(2, '0');

  const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(PAYEE_NAME)}&am=${order.netAmount}&tn=Order%20${order.orderNumber}&cu=INR`;

  const handleSimulatePayment = () => {
    setPaymentStatus('Processing');
    setTimeout(() => {
      setPaymentStatus('Success');
      setTimeout(() => {
        onSuccess('txn_' + Math.random().toString(36).substr(2, 9));
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row relative">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          disabled={paymentStatus === 'Processing' || paymentStatus === 'Success'}
          className="absolute top-4 right-4 p-2 text-textLight hover:text-red-500 transition-colors z-10 disabled:opacity-50"
        >
          <X size={24} />
        </button>

        {/* Left Side: Order Summary */}
        <div className="w-full md:w-1/3 bg-surface p-8 border-r border-border flex flex-col">
          <h2 className="text-xl font-bold text-text mb-6">Order Summary</h2>
          
          <div className="mb-4">
            <p className="text-sm text-textLight">Token Number</p>
            <p className="font-mono text-lg font-bold text-primary">{order.token?.tokenNumber || 'Pending'}</p>
          </div>
          
          <div className="mb-6">
            <p className="text-sm text-textLight">Order Number</p>
            <p className="font-mono text-text">{order.orderNumber}</p>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 mb-6 space-y-3">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start text-sm">
                <div>
                  <p className="font-medium text-text">
                    {item.product?.productName || item.combo?.comboName} x{item.quantity}
                  </p>
                </div>
                <p className="font-bold text-text">₹{Number(item.totalPrice).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-4 mt-auto">
            <div className="flex justify-between items-center text-lg font-bold">
              <span className="text-text">Grand Total</span>
              <span className="text-primary text-2xl">₹{order.netAmount}</span>
            </div>
          </div>
        </div>

        {/* Right Side: QR & Payment Status */}
        <div className="w-full md:w-2/3 p-8 flex flex-col items-center justify-center relative">
          
          {paymentStatus === 'Waiting' && (
            <div className="flex flex-col items-center text-center animate-fade-in w-full max-w-sm">
              <h2 className="text-2xl font-bold text-text mb-2">Scan to Pay</h2>
              <p className="text-textLight mb-8">Pay with any UPI app</p>
              
              <div className="p-4 bg-white border-2 border-primary/20 rounded-2xl shadow-lg mb-6 relative">
                {/* Simulated Scanner corners */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-xl"></div>
                
                <QRCodeSVG 
                  value={upiLink}
                  size={220}
                  bgColor={"#ffffff"}
                  fgColor={"#1a1a1a"}
                  level={"Q"}
                  imageSettings={{
                    src: "https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg",
                    x: undefined,
                    y: undefined,
                    height: 30,
                    width: 60,
                    excavate: true,
                  }}
                />
              </div>

              <div className="w-full bg-surface p-4 rounded-xl border border-border mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-textLight">Amount</span>
                  <span className="font-bold text-lg">₹{order.netAmount}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-textLight">UPI ID</span>
                  <span className="font-mono text-sm font-medium">{UPI_ID}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-textLight">Merchant</span>
                  <span className="font-medium text-sm">{PAYEE_NAME}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-red-500 font-mono text-xl font-bold">
                <Loader2 size={20} className="animate-spin" />
                {minutes}:{seconds}
              </div>
              <p className="text-xs text-textLight mt-2">Waiting for payment confirmation...</p>
            </div>
          )}

          {paymentStatus === 'Processing' && (
            <div className="flex flex-col items-center justify-center animate-fade-in py-12">
              <div className="w-24 h-24 bg-blue-500/10 text-blue-500 rounded-full flex items-center justify-center mb-6">
                <Loader2 size={48} className="animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-text mb-2">Processing Payment</h2>
              <p className="text-textLight text-center max-w-xs">Please wait while we verify your transaction with the bank...</p>
            </div>
          )}

          {paymentStatus === 'Success' && (
            <div className="flex flex-col items-center justify-center animate-fade-in py-12">
              <div className="w-24 h-24 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-6 animate-bounce">
                <CheckCircle size={48} />
              </div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Payment Successful!</h2>
              <p className="text-textLight">Redirecting to receipt...</p>
            </div>
          )}

          {paymentStatus === 'Failed' && (
            <div className="flex flex-col items-center justify-center animate-fade-in py-12">
              <div className="w-24 h-24 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-6">
                <XCircle size={48} />
              </div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">Payment Failed or Timeout</h2>
              <p className="text-textLight text-center max-w-xs mb-8">The payment session expired or was declined.</p>
              
              <button 
                onClick={() => {
                  setTimeLeft(300);
                  setPaymentStatus('Waiting');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-secondary text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
              >
                <RefreshCw size={20} /> Try Again
              </button>
            </div>
          )}

          {/* Dev Simulate Button (Remove in production when webhook is ready) */}
          {paymentStatus === 'Waiting' && (
            <button 
              onClick={handleSimulatePayment}
              className="absolute bottom-4 right-4 px-4 py-2 bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-800 rounded-lg text-xs font-bold transition-colors shadow-sm"
              title="Simulate Webhook Success"
            >
              Simulate Success
            </button>
          )}

        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
