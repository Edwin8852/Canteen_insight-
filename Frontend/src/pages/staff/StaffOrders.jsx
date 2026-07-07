import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { CheckCircle, XCircle, UserPlus, Loader2, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const StaffOrders = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['staffOrders'],
    queryFn: async () => {
      const response = await api.get('/orders');
      return response.data.data;
    }
  });

  const { data: chefs = [] } = useQuery({
    queryKey: ['chefsList'],
    queryFn: async () => {
      // Mocking chefs list fetch since we may not have a dedicated endpoint yet
      // In real scenario, fetch users with role 'Chef'
      const res = await api.get('/auth/users');
      return res.data.data.users.filter(u => u.role === 'Chef');
    }
  });

  const acceptMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.patch(`/orders/accept/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Order accepted successfully');
      queryClient.invalidateQueries(['staffOrders']);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.patch(`/orders/reject/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.error('Order rejected');
      queryClient.invalidateQueries(['staffOrders']);
    }
  });

  const assignChefMutation = useMutation({
    mutationFn: async ({ orderId, chefId }) => {
      const res = await api.patch(`/orders/assign-chef/${orderId}`, { chefId });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Chef assigned successfully');
      queryClient.invalidateQueries(['staffOrders']);
    }
  });

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary">Order Management</h1>
          <p className="text-textLight mt-1">Review, accept, and assign customer orders to the kitchen.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search Order ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textLight" size={18} />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-white"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.map(order => (
          <div key={order.id} className="bg-white rounded-3xl p-6 shadow-sm border border-border flex flex-col gap-4">
            <div className="flex justify-between items-start border-b border-border pb-4">
              <div>
                <h3 className="font-bold text-xl text-secondary">{order.orderNumber}</h3>
                <p className="text-sm text-textLight">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                order.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                order.status === 'Accepted' ? 'bg-blue-100 text-blue-700' :
                order.status === 'Completed' ? 'bg-green-100 text-green-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {order.status}
              </span>
            </div>

            <div className="flex-1">
              <p className="text-sm font-bold text-secondary mb-2">Order Items:</p>
              <ul className="text-sm text-textLight space-y-1">
                {order.items?.map((item, idx) => (
                  <li key={idx}>• {item.quantity}x {item.product ? item.product.productName : item.combo?.comboName}</li>
                ))}
                {!order.items?.length && <li>• No items loaded</li>}
              </ul>
              
              <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                <span className="font-medium text-secondary">Total Amount</span>
                <span className="font-extrabold text-primary text-lg">₹{order.netAmount}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-2">
              {order.status === 'Pending' && (
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => acceptMutation.mutate(order.id)}
                    disabled={acceptMutation.isPending}
                    className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 transition-colors"
                  >
                    <CheckCircle size={16} /> Accept
                  </button>
                  <button 
                    onClick={() => rejectMutation.mutate(order.id)}
                    disabled={rejectMutation.isPending}
                    className="bg-red-50 hover:bg-red-100 text-red-600 font-bold py-2 rounded-xl flex items-center justify-center gap-1 transition-colors"
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              )}
              
              {order.status === 'Accepted' && !order.assignedChefId && (
                <div className="flex items-center gap-2">
                  <select 
                    id={`chef-select-${order.id}`}
                    className="flex-1 p-2 border border-border rounded-xl text-sm outline-none"
                    defaultValue=""
                  >
                    <option value="" disabled>Select Chef...</option>
                    {chefs.map(chef => (
                      <option key={chef.id} value={chef.id}>{chef.name}</option>
                    ))}
                  </select>
                  <button 
                    onClick={() => {
                      const chefId = document.getElementById(`chef-select-${order.id}`).value;
                      if (!chefId) return toast.error("Select a chef first");
                      assignChefMutation.mutate({ orderId: order.id, chefId });
                    }}
                    disabled={assignChefMutation.isPending}
                    className="bg-primary hover:bg-orange-600 text-white p-2 px-4 rounded-xl flex items-center justify-center transition-colors"
                  >
                    <UserPlus size={18} /> Assign
                  </button>
                </div>
              )}

              {order.assignedChefId && (
                <div className="bg-green-50 text-green-700 text-center font-bold text-sm py-2 rounded-xl border border-green-200">
                  Chef Assigned
                </div>
              )}
            </div>
          </div>
        ))}
        {filteredOrders.length === 0 && (
          <div className="col-span-full py-12 text-center bg-white rounded-3xl border border-dashed border-border">
            <p className="text-textLight font-medium">No orders found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffOrders;
