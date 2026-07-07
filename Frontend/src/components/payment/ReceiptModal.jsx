import React, { useRef } from 'react';
import { X, Printer, CheckCircle } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';

const ReceiptModal = ({ order, paymentDetails, isOpen, onClose }) => {
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  if (!isOpen || !order || !paymentDetails) return null;

  const gstAmount = (order.netAmount * 0.18).toFixed(2); // Mock 18% GST calculation (assuming netAmount includes it for this display)
  const baseAmount = (order.netAmount - gstAmount).toFixed(2);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-secondary/90 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col relative">
        
        {/* Header Actions */}
        <div className="flex justify-between items-center p-4 border-b border-border bg-surface/50">
          <button onClick={onClose} className="p-2 text-textLight hover:text-text rounded-full hover:bg-border transition-colors">
            <X size={20} />
          </button>
          <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors">
            <Printer size={16} /> Print Receipt
          </button>
        </div>

        {/* Printable Area */}
        <div className="p-8 overflow-y-auto max-h-[80vh]" ref={componentRef}>
          
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-xl font-bold text-text">Payment Successful</h2>
            <p className="text-textLight text-sm mt-1">Thank you for your order!</p>
          </div>

          <div className="border-t border-b border-dashed border-border py-4 mb-6 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Order No:</span>
              <span className="font-mono font-medium text-text">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Token No:</span>
              <span className="font-mono font-bold text-primary text-base">{order.token?.tokenNumber || 'Pending'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Date:</span>
              <span className="font-medium text-text">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Time:</span>
              <span className="font-medium text-text">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>

          <div className="mb-6 space-y-3">
            <h3 className="text-xs font-bold text-textLight uppercase tracking-wider mb-2">Transaction Details</h3>
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Payment ID:</span>
              <span className="font-mono text-xs">{paymentDetails.paymentId || 'PAY-' + Math.floor(Math.random()*10000)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Txn ID:</span>
              <span className="font-mono text-xs">{paymentDetails.transactionId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Method:</span>
              <span className="font-medium text-text">{paymentDetails.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-textLight">Customer:</span>
              <span className="font-medium text-text">{order.customer?.name || 'Walk-in Customer'}</span>
            </div>
          </div>

          <div className="border-t border-border pt-4 mb-6">
            <h3 className="text-xs font-bold text-textLight uppercase tracking-wider mb-3">Order Items</h3>
            <div className="space-y-2 mb-4">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-text">{item.product?.productName || item.combo?.comboName} x{item.quantity}</span>
                  <span className="text-text">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div className="space-y-1 text-sm border-t border-dashed border-border pt-3">
              <div className="flex justify-between text-textLight">
                <span>Subtotal</span>
                <span>₹{baseAmount}</span>
              </div>
              <div className="flex justify-between text-textLight">
                <span>GST (18%)</span>
                <span>₹{gstAmount}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-text mt-2 pt-2 border-t border-border">
                <span>Total Paid</span>
                <span>₹{order.netAmount}</span>
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-textLight mt-8">
            <p className="font-bold text-text mb-1">AI Canteen</p>
            <p>123 Tech Park, Bangalore</p>
            <p>GSTIN: 29ABCDE1234F1Z5</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
