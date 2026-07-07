import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerCart = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await api.get('/cart');
      return response.data.data.cart;
    }
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ id, quantity }) => {
      const response = await api.put(`/cart/${id}`, { quantity });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update quantity');
    }
  });

  const removeItemMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/cart/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Item removed');
    }
  });

  const checkoutMutation = useMutation({
    mutationFn: async (orderData) => {
      const response = await api.post('/orders', orderData);
      return response.data;
    },
    onSuccess: async () => {
      await api.delete('/cart'); // Clear cart after successful order
      queryClient.invalidateQueries(['cart']);
      queryClient.invalidateQueries(['customerDashboard']);
      toast.success('Order placed successfully!');
      navigate('/customer/track-token');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  const items = cart?.items || [];
  
  let subtotal = 0;
  items.forEach(item => {
    const price = item.product ? item.product.sellingPrice : item.combo.price;
    subtotal += price * item.quantity;
  });
  
  const tax = subtotal * 0.05; // 5% GST
  const grandTotal = subtotal + tax;

  const handleCheckout = () => {
    navigate('/customer/checkout');
  };

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <ShoppingBag className="text-primary" size={32} /> My Cart
        </h1>
        <p className="text-textLight mt-1">Review your items and proceed to checkout</p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-border shadow-sm flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-orange-50 text-orange-200 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag size={48} />
          </div>
          <h2 className="text-2xl font-bold text-secondary mb-2">Your cart is empty</h2>
          <p className="text-textLight mb-8 max-w-md">Looks like you haven't added anything to your cart yet. Browse our menu to find something delicious!</p>
          <Link to="/customer/menu" className="bg-primary hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-colors">
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* Cart Items */}
          <div className="lg:w-2/3 space-y-4">
            {items.map(item => {
              const isProduct = !!item.product;
              const details = isProduct ? item.product : item.combo;
              const name = isProduct ? details.productName : details.comboName;
              const price = isProduct ? details.sellingPrice : details.price;
              
              return (
                <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm border border-border flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-24 h-24 bg-surface rounded-xl overflow-hidden shrink-0">
                    <img src={details.image ? `http://localhost:5000/${details.image.startsWith('/') ? details.image.substring(1) : details.image}` : 'https://placehold.co/600x400/E9CFB0/EB5D3B?text=No+Image'} alt={name} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-secondary text-lg truncate">{name}</h3>
                    <p className="font-extrabold text-primary">₹{price}</p>
                    
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-3 bg-surface rounded-lg p-1">
                        <button 
                          onClick={() => updateQuantityMutation.mutate({ id: item.id, quantity: item.quantity - 1 })}
                          disabled={updateQuantityMutation.isPending || item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center bg-white rounded-md text-secondary shadow-sm hover:bg-gray-50 disabled:opacity-50"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="font-bold w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantityMutation.mutate({ id: item.id, quantity: item.quantity + 1 })}
                          disabled={updateQuantityMutation.isPending}
                          className="w-8 h-8 flex items-center justify-center bg-white rounded-md text-secondary shadow-sm hover:bg-gray-50 disabled:opacity-50"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeItemMutation.mutate(item.id)}
                        disabled={removeItemMutation.isPending}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium"
                      >
                        <Trash2 size={16} /> Remove
                      </button>
                    </div>
                  </div>
                  
                  <div className="hidden sm:block text-right self-start">
                    <p className="text-xs text-textLight font-medium uppercase tracking-wider mb-1">Total</p>
                    <p className="font-bold text-secondary text-xl">₹{price * item.quantity}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-border sticky top-6">
              <h3 className="text-xl font-bold text-secondary mb-6 pb-4 border-b border-border">Order Summary</h3>
              
              <div className="space-y-4 text-sm font-medium">
                <div className="flex justify-between text-textLight">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="text-secondary">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-textLight">
                  <span>Taxes (5% GST)</span>
                  <span className="text-secondary">₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-textLight">
                  <span>Discount</span>
                  <span className="text-green-600">-₹0.00</span>
                </div>
                
                <div className="pt-4 mt-4 border-t border-border flex justify-between items-end">
                  <span className="text-lg font-bold text-secondary">Grand Total</span>
                  <span className="text-3xl font-extrabold text-primary">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={checkoutMutation.isPending}
                className="w-full mt-8 bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all hover:-translate-y-1 disabled:opacity-50 disabled:transform-none"
              >
                {checkoutMutation.isPending ? (
                  <Loader2 className="animate-spin" size={24} />
                ) : (
                  <>
                    Proceed to Checkout <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
          
        </div>
      )}
    </div>
  );
};

export default CustomerCart;
