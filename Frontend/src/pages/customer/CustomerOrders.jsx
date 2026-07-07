import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Clock, Receipt, FileText, Loader2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerOrders = () => {
  const { data: orders = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['customerOrders'],
    queryFn: async () => {
      const response = await api.get('/customer/my-orders');
      return response.data.data.orders;
    }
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
        <p className="text-red-500 mb-4 font-medium">Failed to load orders.</p>
        <button onClick={() => refetch()} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl">
          <RefreshCw size={18} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <Clock className="text-primary" size={32} /> Order History
        </h1>
        <p className="text-textLight mt-1">Review all your past and active orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-border shadow-sm flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-orange-50 text-orange-200 rounded-full flex items-center justify-center mb-6">
            <Receipt size={48} />
          </div>
          <h2 className="text-2xl font-bold text-secondary mb-2">No orders found</h2>
          <p className="text-textLight mb-8 max-w-md">You haven't placed any orders yet. Once you do, they will appear here.</p>
          <Link to="/customer/menu" className="bg-primary hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-colors">
            Start Ordering
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl p-5 shadow-sm border border-border flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow">
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-surface rounded-xl flex items-center justify-center text-primary shrink-0">
                  <FileText size={24} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h3 className="font-bold text-secondary text-lg">Order #{order.orderNumber}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                      ${order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                        order.status === 'Accepted' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'Preparing' ? 'bg-purple-100 text-purple-800' :
                        order.status === 'Ready' ? 'bg-green-100 text-green-800' :
                        order.status === 'Completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }
                    `}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-textLight">
                    {new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                  
                  <div className="mt-3 flex flex-wrap gap-2 text-sm text-textLight font-medium">
                    {order.items?.map((item, idx) => (
                      <span key={item.id} className="bg-surface px-2 py-1 rounded-md">
                        {item.quantity}x {item.product ? item.product.productName : item.combo?.comboName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t border-border md:border-t-0 pt-4 md:pt-0 mt-2 md:mt-0">
                <div className="text-left md:text-right">
                  <p className="text-xs text-textLight font-bold uppercase tracking-widest mb-1">Total Amount</p>
                  <p className="font-extrabold text-primary text-2xl">₹{order.totalAmount}</p>
                </div>
                
                <div className="mt-0 md:mt-3 flex gap-2">
                  {order.token && (
                    <Link to="/customer/track-token" className="bg-accent text-secondary hover:bg-yellow-400 font-bold px-4 py-2 rounded-lg text-sm transition-colors shadow-sm">
                      View Token
                    </Link>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerOrders;
