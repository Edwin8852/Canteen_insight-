import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Loader2, PlayCircle, Clock, Utensils, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const AssignedOrders = () => {
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['chefOrders', 'assigned'],
    queryFn: async () => {
      const response = await api.get('/orders/chef');
      return response.data.data;
    },
    refetchInterval: 10000 // Refresh every 10s
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }) => {
      const res = await api.patch(`/orders/${orderId}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Order is now Preparing!');
      queryClient.invalidateQueries(['chefOrders', 'assigned']);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  // Assigned orders for the chef have the status "Accepted"
  const assignedOrders = orders.filter(order => order.status === 'Accepted');

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-border">
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
          <Utensils size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-secondary">Assigned Orders</h1>
          <p className="text-textLight mt-1 font-medium">Orders assigned to you waiting to be prepared.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {assignedOrders.map(order => (
          <div key={order.id} className="bg-white rounded-3xl p-6 shadow-sm border border-t-4 border-t-blue-500 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start border-b border-border pb-4">
              <div>
                <h3 className="font-bold text-2xl text-secondary">{order.orderNumber}</h3>
                <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                  New Assignment
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-textLight">Time Added</span>
                <span className="px-3 py-1 bg-surface rounded-full text-sm font-bold text-secondary mt-1 flex items-center gap-1">
                  <Clock size={14} />
                  {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            <div className="flex-1">
              <p className="text-sm font-bold text-secondary mb-3">Order Items:</p>
              <ul className="space-y-2">
                {order.items?.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-start border-b border-border pb-2 last:border-0">
                    <span className="font-bold text-primary w-8">{item.quantity}x</span>
                    <span className="font-medium text-secondary flex-1">
                      {item.product ? item.product.productName : item.combo?.comboName}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <button 
                onClick={() => updateStatusMutation.mutate({ orderId: order.id, status: 'Preparing' })}
                disabled={updateStatusMutation.isPending}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                {updateStatusMutation.isPending && updateStatusMutation.variables?.orderId === order.id ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <PlayCircle size={20} /> Start Preparing
                  </>
                )}
              </button>
            </div>
          </div>
        ))}

        {assignedOrders.length === 0 && (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-border flex flex-col items-center">
            <AlertCircle size={48} className="text-textLight mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-secondary mb-2">No Assigned Orders</h3>
            <p className="text-textLight">There are no new orders waiting to be prepared.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignedOrders;
