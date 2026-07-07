import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { Coffee, ShoppingBag, Clock, Loader2, RefreshCw, Star, Tag, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerDashboard = () => {
  const queryClient = useQueryClient();
  const { data: dashboardData, isLoading, isError, refetch } = useQuery({
    queryKey: ['customerDashboard'],
    queryFn: async () => {
      const response = await api.get('/customer/dashboard');
      return response.data.data;
    }
  });

  const addToCartMutation = useMutation({
    mutationFn: async (productId) => {
      const response = await api.post('/cart', { productId, quantity: 1 });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Added to cart');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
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
        <p className="text-red-500 mb-4 font-medium">Failed to load dashboard data.</p>
        <button onClick={() => refetch()} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl">
          <RefreshCw size={18} /> Retry
        </button>
      </div>
    );
  }

  const { activeToken, activeOrder, pendingOrders, completedOrders, recentOrders, activeCombos, popularProducts } = dashboardData;

  return (
    <div className="space-y-6 pb-20">
      
      {/* Active Token Banner */}
      {activeToken && (
        <div className="bg-gradient-to-r from-primary to-orange-500 rounded-3xl p-6 text-white shadow-lg flex flex-col sm:flex-row justify-between items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
          <div className="relative z-10 text-center sm:text-left">
            <h2 className="text-xl font-bold mb-1 opacity-90">Your Order is {activeOrder?.status}!</h2>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-extrabold tracking-wider">{activeToken.tokenNumber}</span>
              <span className="text-sm bg-white/20 px-3 py-1 rounded-full uppercase tracking-widest font-bold shadow-sm">
                Token
              </span>
            </div>
          </div>
          <Link to="/customer/track-token" className="relative z-10 bg-white text-primary hover:bg-orange-50 px-6 py-3 rounded-xl font-bold transition-colors shadow-md">
            Track Live
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-border flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-3">
            <Clock size={24} />
          </div>
          <p className="text-2xl font-bold text-secondary">{pendingOrders}</p>
          <p className="text-sm font-medium text-textLight">Pending</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-border flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-3">
            <ShoppingBag size={24} />
          </div>
          <p className="text-2xl font-bold text-secondary">{completedOrders}</p>
          <p className="text-sm font-medium text-textLight">Completed</p>
        </div>
        <Link to="/customer/menu" className="bg-gradient-to-br from-surface to-orange-100 p-5 rounded-2xl shadow-sm border border-orange-200 flex flex-col items-center justify-center text-center hover:shadow-md transition-all group">
          <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Coffee size={24} />
          </div>
          <p className="text-sm font-bold text-primary">Browse Menu</p>
        </Link>
        <Link to="/customer/combos" className="bg-gradient-to-br from-secondary to-gray-800 p-5 rounded-2xl shadow-sm border border-gray-700 flex flex-col items-center justify-center text-center hover:shadow-md transition-all group">
          <div className="w-12 h-12 bg-accent text-secondary rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Tag size={24} />
          </div>
          <p className="text-sm font-bold text-accent">Combo Offers</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Popular Products */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-end">
            <h3 className="text-xl font-bold text-secondary flex items-center gap-2">
              <Star className="text-accent" size={24} /> Popular Items
            </h3>
            <Link to="/customer/menu" className="text-sm font-bold text-primary hover:underline">View All</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {popularProducts?.map(product => (
              <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-md transition-shadow group relative flex flex-col">
                <div className="h-32 w-full bg-surface relative overflow-hidden">
                  <img src={product.image ? `http://localhost:5000/${product.image.startsWith('/') ? product.image.substring(1) : product.image}` : 'https://placehold.co/600x400/E9CFB0/EB5D3B?text=No+Image'} alt={product.productName} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-secondary text-sm line-clamp-1">{product.productName}</h4>
                    <p className="text-primary font-bold mt-1">₹{product.sellingPrice}</p>
                  </div>
                  <button
                    onClick={() => addToCartMutation.mutate(product.id)}
                    disabled={addToCartMutation.isPending}
                    className="w-full mt-3 bg-orange-50 hover:bg-primary hover:text-white text-primary border border-primary/20 font-bold py-2 rounded-xl flex justify-center items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group/btn text-sm"
                  >
                    {addToCartMutation.isPending && addToCartMutation.variables === product.id ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <>
                        <Plus size={16} className="group-hover/btn:scale-110 transition-transform" /> Add
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-border h-fit">
          <h3 className="text-xl font-bold text-secondary mb-4 flex items-center gap-2">
            <Clock className="text-textLight" size={24} /> Recent Orders
          </h3>
          {recentOrders?.length === 0 ? (
            <p className="text-textLight text-center py-8">No recent orders found.</p>
          ) : (
            <div className="space-y-4">
              {recentOrders?.map(order => (
                <div key={order.id} className="flex justify-between items-center p-3 hover:bg-surface rounded-xl transition-colors">
                  <div>
                    <p className="font-bold text-secondary text-sm">Order #{order.orderNumber}</p>
                    <p className="text-xs text-textLight">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">₹{order.totalAmount}</p>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
              <Link to="/customer/orders" className="block text-center w-full py-3 mt-2 text-sm font-bold text-primary hover:bg-surface rounded-xl transition-colors">
                View All History
              </Link>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default CustomerDashboard;
