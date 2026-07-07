import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Ticket, CheckCircle2, Clock, ChefHat, Package, Check, Loader2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const TrackToken = () => {
  // We can poll every 10 seconds to get live updates
  const { data: activeOrders = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['activeOrders'],
    queryFn: async () => {
      const response = await api.get('/customer/my-orders');
      // Filter orders that are not fully completed or rejected
      return response.data.data.orders.filter(o => !['Completed', 'Rejected'].includes(o.status));
    },
    refetchInterval: 10000 // Poll every 10s
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl shadow-sm">
        <p className="text-red-500 mb-4 font-medium">Failed to load active tokens.</p>
        <button onClick={() => refetch()} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl">
          <RefreshCw size={18} /> Retry
        </button>
      </div>
    );
  }

  const steps = [
    { status: 'Pending', label: 'Order Placed', icon: <Clock size={20} /> },
    { status: 'Accepted', label: 'Accepted by Staff', icon: <CheckCircle2 size={20} /> },
    { status: 'Preparing', label: 'Preparing in Kitchen', icon: <ChefHat size={20} /> },
    { status: 'Ready', label: 'Ready for Pickup', icon: <Package size={20} /> },
    { status: 'Completed', label: 'Collected', icon: <Check size={20} /> },
  ];

  const getStepIndex = (status) => {
    return steps.findIndex(s => s.status === status);
  };

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <Ticket className="text-primary" size={32} /> Live Tracking
        </h1>
        <p className="text-textLight mt-1">Track the live status of your active orders</p>
      </div>

      {activeOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-border shadow-sm flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-2xl font-bold text-secondary mb-2">No active orders</h2>
          <p className="text-textLight mb-8 max-w-md">You don't have any orders currently being processed. Check your history for completed orders.</p>
          <div className="flex gap-4">
            <Link to="/customer/orders" className="bg-white border border-border hover:bg-gray-50 text-secondary font-bold py-3 px-6 rounded-xl shadow-sm transition-colors">
              Order History
            </Link>
            <Link to="/customer/menu" className="bg-primary hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-colors">
              Browse Menu
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {activeOrders.map(order => {
            const currentStep = getStepIndex(order.status);
            
            return (
              <div key={order.id} className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 pb-6 border-b border-border">
                  <div>
                    <p className="text-sm text-textLight font-bold uppercase tracking-wider mb-1">Order #{order.orderNumber}</p>
                    <h2 className="text-2xl font-black text-secondary">Token: {order.token?.tokenNumber || 'WAITING'}</h2>
                  </div>
                  {order.status === 'Ready' && (
                    <div className="bg-green-100 text-green-700 font-bold px-4 py-2 rounded-xl animate-pulse flex items-center gap-2">
                      <Package size={20} /> Please collect your order
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="relative mb-12 mt-4 max-w-4xl mx-auto px-4">
                  <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 rounded-full"></div>
                  <div 
                    className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 rounded-full transition-all duration-1000 ease-in-out"
                    style={{ width: `${(Math.max(0, currentStep) / (steps.length - 1)) * 100}%` }}
                  ></div>

                  <div className="relative flex justify-between">
                    {steps.map((step, idx) => {
                      const isCompleted = currentStep >= idx;
                      const isCurrent = currentStep === idx;
                      
                      return (
                        <div key={step.status} className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 relative z-10 transition-colors duration-500 ${
                            isCurrent ? 'bg-primary border-orange-200 text-white shadow-lg scale-110' :
                            isCompleted ? 'bg-primary border-primary text-white' : 
                            'bg-white border-gray-200 text-gray-400'
                          }`}>
                            {step.icon}
                          </div>
                          <div className={`absolute top-12 whitespace-nowrap text-xs sm:text-sm font-bold transition-colors ${
                            isCurrent ? 'text-primary' : isCompleted ? 'text-secondary' : 'text-gray-400'
                          }`}>
                            {step.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* Order Details Summary */}
                <div className="mt-16 bg-surface p-4 rounded-xl">
                  <p className="text-sm font-bold text-secondary mb-2">Order Items:</p>
                  <div className="flex flex-wrap gap-2 text-sm text-textLight font-medium">
                    {order.items?.map((item) => (
                      <span key={item.id} className="bg-white px-3 py-1.5 rounded-lg border border-border shadow-sm">
                        {item.quantity}x {item.product ? item.product.productName : item.combo?.comboName}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TrackToken;
