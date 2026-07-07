import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Loader2, MapPin, Coffee, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerCheckout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [deliveryType, setDeliveryType] = useState('Dine In');

  const { data: cart, isLoading: isCartLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await api.get('/cart');
      return response.data.data.cart;
    }
  });

  const { data: profile } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: async () => {
      const response = await api.get('/customer/profile');
      return response.data.data.profile;
    }
  });

  const checkoutMutation = useMutation({
    mutationFn: async (orderData) => {
      const response = await api.post('/orders', orderData);
      return response.data.data;
    },
    onSuccess: async (data) => {
      await api.delete('/cart'); // Clear cart
      queryClient.invalidateQueries(['cart']);
      navigate('/customer/payment', { state: { orderId: data.id } });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to initialize checkout');
    }
  });

  if (isCartLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  const items = cart?.items || [];
  if (items.length === 0) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold text-secondary mb-4">Your cart is empty</h2>
        <button onClick={() => navigate('/customer/menu')} className="bg-primary text-white font-bold py-3 px-8 rounded-xl">Browse Menu</button>
      </div>
    );
  }

  let subtotal = 0;
  items.forEach(item => {
    const price = item.product ? item.product.sellingPrice : item.combo.price;
    subtotal += price * item.quantity;
  });
  
  const tax = subtotal * 0.05; // 5% GST
  const grandTotal = subtotal + tax;

  const handleProceedToPayment = () => {
    const orderItems = items.map(item => {
      const payload = { quantity: item.quantity };
      if (item.productId) payload.productId = item.productId;
      if (item.comboId) payload.comboId = item.comboId;
      return payload;
    });

    checkoutMutation.mutate({
      items: orderItems,
      taxAmount: tax,
      discountAmount: 0
    });
  };

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          Checkout
        </h1>
        <p className="text-textLight mt-1">Confirm your details and proceed to payment</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left Column: Details */}
        <div className="lg:w-2/3 space-y-6">
          
          {/* Customer Details */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-border">
            <h3 className="text-xl font-bold text-secondary mb-4">Customer Details</h3>
            <div className="bg-surface rounded-2xl p-4 flex flex-col gap-2">
              <p className="font-bold text-lg">{profile?.user?.firstName} {profile?.user?.lastName}</p>
              <p className="text-textLight">{profile?.user?.email}</p>
              <p className="text-textLight">{profile?.user?.phoneNumber || 'No phone number provided'}</p>
            </div>
          </div>

          {/* Delivery Type */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-border">
            <h3 className="text-xl font-bold text-secondary mb-4">Order Type</h3>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setDeliveryType('Dine In')}
                className={`p-4 rounded-2xl border-2 font-bold flex flex-col items-center gap-2 transition-all ${
                  deliveryType === 'Dine In' ? 'border-primary bg-orange-50 text-primary' : 'border-border text-textLight hover:border-primary/50'
                }`}
              >
                <Coffee size={24} />
                Dine In
              </button>
              <button 
                onClick={() => setDeliveryType('Take Away')}
                className={`p-4 rounded-2xl border-2 font-bold flex flex-col items-center gap-2 transition-all ${
                  deliveryType === 'Take Away' ? 'border-primary bg-orange-50 text-primary' : 'border-border text-textLight hover:border-primary/50'
                }`}
              >
                <MapPin size={24} />
                Take Away
              </button>
            </div>
          </div>

          {/* Ordered Items Preview */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-border">
            <h3 className="text-xl font-bold text-secondary mb-4">Items to Order</h3>
            <div className="space-y-3">
              {items.map(item => {
                const isProduct = !!item.product;
                const details = isProduct ? item.product : item.combo;
                const name = isProduct ? details.productName : details.comboName;
                const price = isProduct ? details.sellingPrice : details.price;
                return (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-primary w-6">{item.quantity}x</span>
                      <span className="font-medium text-secondary">{name}</span>
                    </div>
                    <span className="font-bold">₹{price * item.quantity}</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Column: Order Summary */}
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

            <div className="mt-8 space-y-3">
              <button
                onClick={handleProceedToPayment}
                disabled={checkoutMutation.isPending}
                className="w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all hover:-translate-y-1 disabled:opacity-50 disabled:transform-none"
              >
                {checkoutMutation.isPending ? (
                  <Loader2 className="animate-spin" size={24} />
                ) : (
                  <>
                    Proceed to Payment <CreditCard size={20} />
                  </>
                )}
              </button>
              <button
                onClick={() => navigate('/customer/cart')}
                disabled={checkoutMutation.isPending}
                className="w-full bg-surface hover:bg-gray-200 text-secondary font-bold py-3 rounded-xl transition-colors"
              >
                Back to Cart
              </button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default CustomerCheckout;
