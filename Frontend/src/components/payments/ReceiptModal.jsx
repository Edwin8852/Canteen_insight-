import React, { useRef } from 'react';
import { X, Printer, Download } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';

const ReceiptModal = ({ payment, order, onClose }) => {
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Receipt-${order?.orderNumber || payment?.id}`,
  });

  if (!payment || !order) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-secondary/80 backdrop-blur-sm transition-opacity">
      <div 
        className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface/50">
          <h2 className="text-xl font-bold text-secondary">Receipt</h2>
          <button 
            onClick={onClose}
            className="p-2 text-textLight hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-8 custom-scrollbar bg-gray-50 flex justify-center">
          {/* Printable Area */}
          <div 
            ref={componentRef} 
            className="bg-white w-full max-w-[80mm] p-6 shadow-sm border border-gray-100 mx-auto"
            style={{ fontFamily: 'monospace', color: '#000' }}
          >
            <div className="text-center mb-6 border-b border-dashed border-gray-300 pb-4">
              <h2 className="text-xl font-bold mb-1 uppercase">Canteen Insight</h2>
              <p className="text-xs">Your perfect meal awaits!</p>
              <p className="text-xs mt-2">Order: {order.orderNumber}</p>
              <p className="text-xs">Date: {new Date(payment.createdAt).toLocaleString()}</p>
              <p className="text-xs">Payment: {payment.paymentMethod}</p>
            </div>

            <div className="mb-6">
              <h1 className="text-4xl font-bold text-center border-2 border-black py-2 rounded-lg mb-4">
                #{order.tokenNumber || '--'}
              </h1>
            </div>

            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="border-b border-dashed border-gray-300">
                  <th className="text-left py-2 font-semibold">Item</th>
                  <th className="text-center py-2 font-semibold">Qty</th>
                  <th className="text-right py-2 font-semibold">Price</th>
                </tr>
              </thead>
              <tbody>
                {order.OrderItems?.map((item, idx) => (
                  <tr key={idx} className="border-b border-dashed border-gray-200 last:border-0">
                    <td className="py-2 break-words max-w-[120px]">{item.Product?.productName || item.Combo?.comboName || 'Item'}</td>
                    <td className="text-center py-2">{item.quantity}</td>
                    <td className="text-right py-2">{Number(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-dashed border-gray-300 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{Number(order.totalAmount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{Number(order.taxAmount).toFixed(2)}</span>
              </div>
              {Number(order.discountAmount) > 0 && (
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>-{Number(order.discountAmount).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base border-t-2 border-black pt-2 mt-2">
                <span>Total (₹)</span>
                <span>{Number(order.netAmount).toFixed(2)}</span>
              </div>
            </div>

            <div className="text-center mt-8 border-t border-dashed border-gray-300 pt-4">
              <p className="font-bold">Thank You!</p>
              <p className="text-xs mt-1">Please visit again</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border flex justify-end gap-3 bg-white">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-white border border-border text-secondary font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={handlePrint}
            className="px-6 py-2.5 bg-primary hover:bg-orangeDark text-white font-bold rounded-xl transition-all shadow-sm shadow-primary/20 flex items-center gap-2"
          >
            <Printer size={18} />
            Print Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
