import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Printer, Download, ShoppingBag, User } from 'lucide-react';
import { orderService } from '../../services/order.service';
import PaymentStatusBadge from './PaymentStatusBadge';
import PaymentMethodBadge from './PaymentMethodBadge';

const PaymentDetailsModal = ({ payment, onClose, onPrintReceipt }) => {
  const { data: orderResponse, isLoading } = useQuery({
    queryKey: ['order', payment?.orderId],
    queryFn: () => orderService.getById(payment.orderId),
    enabled: !!payment?.orderId
  });

  const order = orderResponse?.order || orderResponse;

  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-secondary/50 backdrop-blur-sm transition-opacity">
      <div 
        className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface/50">
          <h2 className="text-xl font-bold text-secondary">Payment Details</h2>
          <button 
            onClick={onClose}
            className="p-2 text-textLight hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 custom-scrollbar">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-24 bg-gray-100 rounded-2xl"></div>
              <div className="h-40 bg-gray-100 rounded-2xl"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border">
                <div>
                  <p className="text-sm font-medium text-textLight uppercase tracking-wider">Payment ID</p>
                  <p className="font-mono text-secondary font-semibold">{payment.id.split('-')[0].toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-textLight uppercase tracking-wider">Amount</p>
                  <p className="text-2xl font-bold text-primary">₹{Number(payment.amount).toFixed(2)}</p>
                </div>
              </div>

              {/* Badges */}
              <div className="flex gap-4">
                <div className="flex-1 bg-white border border-border p-4 rounded-2xl shadow-sm">
                  <p className="text-sm font-medium text-textLight mb-2">Status</p>
                  <PaymentStatusBadge status={payment.status} />
                </div>
                <div className="flex-1 bg-white border border-border p-4 rounded-2xl shadow-sm">
                  <p className="text-sm font-medium text-textLight mb-2">Method</p>
                  <PaymentMethodBadge method={payment.paymentMethod} />
                </div>
                <div className="flex-1 bg-white border border-border p-4 rounded-2xl shadow-sm">
                  <p className="text-sm font-medium text-textLight mb-2">Date</p>
                  <p className="text-sm font-semibold text-secondary">
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Order Information */}
              {order && (
                <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
                  <div className="bg-surface/50 px-5 py-3 border-b border-border flex items-center gap-2">
                    <ShoppingBag size={18} className="text-primary" />
                    <h3 className="font-bold text-secondary">Order Information</h3>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-4">
                      <div>
                        <p className="text-sm text-textLight">Order Number</p>
                        <p className="font-mono font-semibold text-secondary">{order.orderNumber}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-textLight">Token</p>
                        <p className="text-xl font-bold text-primary">#{order.tokenNumber || '--'}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-secondary mb-2">Purchased Items</h4>
                      {(order.items || order.OrderItems)?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <span className="text-secondary">{item.quantity}x {item.product?.productName || item.Product?.productName || item.combo?.comboName || item.Combo?.comboName || 'Item'}</span>
                          <span className="font-medium">₹{Number(item.totalPrice || (item.unitPrice * item.quantity) || 0).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 space-y-2 text-sm">
                      <div className="flex justify-between text-textLight">
                        <span>Subtotal</span>
                        <span>₹{Number(order.totalAmount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-textLight">
                        <span>Tax</span>
                        <span>₹{Number(order.taxAmount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-textLight">
                        <span>Discount</span>
                        <span>-₹{Number(order.discountAmount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-secondary text-base pt-2 border-t border-gray-100 mt-2">
                        <span>Grand Total</span>
                        <span>₹{Number(order.netAmount).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Transaction Details */}
              {payment.transactionId && (
                <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
                  <p className="text-sm font-medium text-textLight mb-1">Transaction ID</p>
                  <p className="font-mono text-sm text-secondary break-all">{payment.transactionId}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-border flex justify-end gap-3 bg-surface/30">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-white border border-border text-secondary font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
          >
            Close
          </button>
          <button 
            type="button"
            onClick={() => onPrintReceipt(payment, order)}
            disabled={isLoading || !order}
            className="px-6 py-2.5 bg-primary hover:bg-orangeDark text-white font-bold rounded-xl transition-all shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Printer size={18} />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetailsModal;
