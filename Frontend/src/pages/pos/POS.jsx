import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Minus, Trash2, ShoppingBag, CreditCard, Banknote, QrCode, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';

import { categoryService } from '../../services/category.service';
import { productService } from '../../services/product.service';
import { orderService } from '../../services/order.service';
import { paymentService } from '../../services/payment.service';
import { comboService } from '../../services/comboService';
import PaymentModal from '../../components/payment/PaymentModal';

const UPI_ID = "bgmkingedwin8486w@okhdfcbank";
const PAYEE_NAME = "Edwin";

const POS = () => {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [pendingUPIOrder, setPendingUPIOrder] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false); // Used for receipt printing

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: categoryService.getAll });
  const { data: products = [], isLoading: productsLoading } = useQuery({ queryKey: ['products'], queryFn: productService.getAll });
  const { data: combos = [], isLoading: combosLoading } = useQuery({ queryKey: ['combos'], queryFn: comboService.getAllCombos });

  // Filtering Products & Combos
  const filteredProducts = useMemo(() => {
    const formattedProducts = products.map(p => ({ ...p, isCombo: false }));
    const formattedCombos = combos.map(c => ({
      ...c,
      isCombo: true,
      productName: c.comboName,
      sellingPrice: c.price,
    }));
    
    const allItems = [...formattedProducts, ...formattedCombos];

    return allItems.filter(p => {
      if (selectedCategory === 'Combos') {
        return p.isCombo && (p.productName?.toLowerCase().includes(searchQuery.toLowerCase()));
      }
      
      // If a regular category is selected, do not show combos
      if (selectedCategory !== 'All' && p.isCombo) return false;

      const matchesCategory = selectedCategory === 'All' || p.categoryId === selectedCategory;
      const matchesSearch = p.productName?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, combos, selectedCategory, searchQuery]);

  // Cart Functions
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.availableQuantity) {
          toast.error(`Only ${product.availableQuantity} ${product.unit} available!`);
          return prev;
        }
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        if (newQty > item.availableQuantity) {
          toast.error(`Stock limit reached!`);
          return item;
        }
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + (Number(item.sellingPrice) * item.quantity), 0);
  const tax = subtotal * 0.05; // 5% flat tax for example
  const total = subtotal + tax;

  // Checkout Mutation
  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const orderPayload = {
        items: cart.map(item => {
          if (item.isCombo) {
            return { comboId: item.id, quantity: item.quantity };
          }
          return { productId: item.id, quantity: item.quantity };
        }),
        taxAmount: tax,
        discountAmount: 0
      };
      
      const newOrder = await orderService.create(orderPayload);

      if (paymentMethod === 'UPI') {
        return { type: 'UPI', order: newOrder };
      }

      await paymentService.processPayment({
        orderId: newOrder.id,
        paymentMethod: paymentMethod,
        status: paymentMethod === 'Cash' ? 'Paid' : 'Paid', // Assuming POS cash is collected immediately
      });

      return { type: 'DIRECT', order: newOrder };
    },
    onSuccess: (result) => {
      if (result.type === 'UPI') {
        // Need to add netAmount manually for the UI if not returned correctly, but orderService.create usually returns it
        setPendingUPIOrder(result.order);
        setIsPaymentModalOpen(true);
        setIsCheckoutModalOpen(false);
      } else {
        toast.success('Order placed successfully!');
        setCompletedOrder(result.order);
        setCart([]);
        setIsCheckoutModalOpen(false);
        queryClient.invalidateQueries(['products', 'dailyTokens', 'staffStats']);
      }
    },
    onError: (error) => {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || error.message || 'Checkout failed');
    }
  });

  const upiPaymentMutation = useMutation({
    mutationFn: async ({ orderId, transactionId }) => {
      await paymentService.processPayment({
        orderId,
        paymentMethod: 'UPI',
        status: 'Paid',
        transactionId
      });
    },
    onSuccess: () => {
      toast.success('UPI Payment successful!');
      setCompletedOrder(pendingUPIOrder);
      setPendingUPIOrder(null);
      setIsPaymentModalOpen(false);
      setCart([]);
      queryClient.invalidateQueries(['products', 'dailyTokens', 'staffStats']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'UPI processing failed');
    }
  });

  const handleUPIPaymentSuccess = (transactionId) => {
    upiPaymentMutation.mutate({ orderId: pendingUPIOrder.id, transactionId });
  };

  const handlePrint = () => {
    window.print(); // Relies on CSS media print queries to only print the receipt area
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-80px)] gap-6 -m-4 lg:-m-8 p-4 lg:p-8 overflow-hidden">
      
      {/* Left: Product Selection */}
      <div className="w-full lg:w-2/3 flex flex-col h-full bg-white rounded-2xl shadow-sm border border-border">
        {/* Header & Search */}
        <div className="p-4 border-b border-border flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textLight" size={20} />
            <input 
              type="text" 
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 bg-surface bg-opacity-30 border border-border rounded-xl focus:outline-none focus:border-primary"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="p-4 border-b border-border overflow-x-auto custom-scrollbar flex gap-2">
          <button 
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-colors ${selectedCategory === 'All' ? 'bg-secondary text-white' : 'bg-surface bg-opacity-50 text-textLight hover:text-secondary'}`}
          >
            All Items
          </button>
          <button 
            onClick={() => setSelectedCategory('Combos')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-colors ${selectedCategory === 'Combos' ? 'bg-primary text-white shadow-sm' : 'bg-surface bg-opacity-50 text-textLight hover:text-secondary'}`}
          >
            🔥 Combos
          </button>
          {categories.map(c => (
            <button 
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-colors ${selectedCategory === c.id ? 'bg-secondary text-white' : 'bg-surface bg-opacity-50 text-textLight hover:text-secondary'}`}
            >
              {c.categoryName}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
          {productsLoading || combosLoading ? (
            <div className="flex justify-center mt-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center mt-10 text-textLight">No products found.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map(p => {
                const isOutOfStock = p.isCombo 
                  ? p.products?.some(prod => prod.availableQuantity === 0) 
                  : p.availableQuantity === 0;

                return (
                  <div 
                    key={p.isCombo ? `combo-${p.id}` : p.id} 
                    onClick={() => !isOutOfStock && addToCart(p)}
                    className={`bg-white border rounded-2xl overflow-hidden cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg ${isOutOfStock ? 'opacity-50 border-gray-200 grayscale cursor-not-allowed' : 'border-border hover:border-primary'}`}
                  >
                    <div className="h-32 bg-surface relative overflow-hidden group">
                      <img 
                        src={p.image ? (p.image.startsWith('/') ? `http://localhost:5000${p.image}` : `http://localhost:5000/${p.image}`) : (p.isCombo ? '/images/default-combo.png' : '/images/default-food.png')} 
                        alt={p.productName} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = p.isCombo ? '/images/default-combo.png' : '/images/default-food.png';
                        }}
                      />
                      {p.isCombo && p.discount > 0 && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white font-bold text-xs px-2 py-1 rounded-lg shadow-md z-10 transform rotate-3">
                          {Number(p.discount).toFixed(0)}% OFF
                        </div>
                      )}
                      {p.isCombo && (
                        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white font-bold text-xs px-2 py-1 rounded-lg shadow-md z-10">
                          COMBO
                        </div>
                      )}
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center z-20">
                          <span className="bg-red-500 text-white font-bold px-3 py-1 rounded-full text-xs shadow-md">Out of Stock</span>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-bold text-secondary text-sm line-clamp-1">{p.productName}</h3>
                      
                      {p.isCombo && p.products && (
                        <p className="text-xs text-textLight mt-1 line-clamp-1 mb-1">
                          {p.products.map(prod => prod.productName).join(' + ')}
                        </p>
                      )}

                      <div className="flex justify-between items-center mt-2">
                        <div className="flex flex-col">
                          {p.isCombo && p.originalPrice && p.originalPrice > p.sellingPrice && (
                            <span className="text-[10px] text-textLight line-through">₹{Number(p.originalPrice).toFixed(2)}</span>
                          )}
                          <span className="text-primary font-black text-sm">₹{Number(p.sellingPrice).toFixed(2)}</span>
                        </div>
                        <span className="text-[10px] bg-surface px-2 py-1 rounded-md text-secondary font-bold">
                          {p.isCombo ? `${p.preparationTime || 10}m prep` : `${p.availableQuantity} left`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-full lg:w-1/3 flex flex-col h-full bg-white rounded-2xl shadow-sm border border-border">
        <div className="p-4 border-b border-border flex items-center justify-between bg-secondary rounded-t-2xl text-white">
          <h2 className="font-bold text-lg flex items-center gap-2"><ShoppingBag size={20}/> Current Order</h2>
          <span className="bg-primary text-xs font-bold px-2 py-1 rounded-full">{cart.length} items</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-textLight opacity-50">
              <ShoppingBag size={48} className="mb-4" />
              <p>Your cart is empty.</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex justify-between items-center pb-4 border-b border-border last:border-0">
                <div className="flex-1">
                  <h4 className="font-bold text-secondary text-sm">{item.productName}</h4>
                  <p className="text-primary font-medium text-xs">₹{Number(item.sellingPrice).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-surface rounded-lg">
                    <button onClick={() => updateQuantity(item.id, -1)} className="p-1 text-secondary hover:text-primary"><Minus size={16} /></button>
                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="p-1 text-secondary hover:text-primary"><Plus size={16} /></button>
                  </div>
                  <h4 className="font-bold text-secondary text-sm w-16 text-right">₹{(item.sellingPrice * item.quantity).toFixed(2)}</h4>
                  <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={18} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout */}
        <div className="p-4 bg-surface bg-opacity-20 rounded-b-2xl border-t border-border space-y-3">
          <div className="flex justify-between text-sm text-textLight">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-textLight">
            <span>Tax (5%)</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-xl text-secondary pt-2 border-t border-border">
            <span>Total</span>
            <span className="text-primary">₹{total.toFixed(2)}</span>
          </div>
          
          <button 
            disabled={cart.length === 0}
            onClick={() => setIsCheckoutModalOpen(true)}
            className="w-full mt-4 bg-primary hover:bg-orangeDark text-white font-bold py-3.5 rounded-xl transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Checkout Order
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 bg-secondary bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold text-secondary mb-6 text-center">Complete Payment</h2>
            
            <div className="bg-surface bg-opacity-30 p-4 rounded-xl mb-6 text-center">
              <p className="text-textLight text-sm">Amount to Pay</p>
              <h3 className="text-4xl font-bold text-primary mt-1">₹{total.toFixed(2)}</h3>
            </div>

            <div className="space-y-3 mb-8">
              <label className="block text-sm font-semibold text-secondary mb-2">Payment Method</label>
              <div className="grid grid-cols-3 gap-3">
                {['Cash', 'Card', 'UPI'].map(method => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${paymentMethod === method ? 'border-primary bg-primary bg-opacity-10 text-primary' : 'border-border text-textLight hover:border-gray-300'}`}
                  >
                    {method === 'Cash' && <Banknote size={24} />}
                    {method === 'Card' && <CreditCard size={24} />}
                    {method === 'UPI' && <QrCode size={24} />}
                    <span className="font-bold text-sm">{method}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setIsCheckoutModalOpen(false)}
                className="flex-1 py-3 border-2 border-border rounded-xl text-secondary font-bold hover:bg-surface transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => checkoutMutation.mutate()}
                disabled={checkoutMutation.isPending}
                className="flex-1 py-3 bg-secondary hover:bg-gray-800 text-white font-bold rounded-xl shadow-md transition-colors disabled:opacity-70"
              >
                {checkoutMutation.isPending ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {completedOrder && (
        <div className="fixed inset-0 bg-secondary bg-opacity-90 flex items-center justify-center z-[60] p-4">
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-sm flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <ShoppingBag size={32} />
            </div>
            <h2 className="text-2xl font-bold text-secondary mb-1">Order Confirmed!</h2>
            <p className="text-textLight mb-6">Token #{completedOrder.token?.tokenNumber || 'T-XXX'} generated.</p>
            
            {/* The printable area */}
            <div id="receipt-area" className="w-full bg-gray-50 border border-gray-200 p-4 rounded-lg mb-6 text-left font-mono text-sm relative">
              <p className="text-center font-bold text-base border-b border-dashed border-gray-300 pb-2 mb-2">CANTEEN INSIGHT</p>
              <p>Order: {completedOrder.orderNumber}</p>
              <p>Date: {new Date(completedOrder.createdAt).toLocaleString()}</p>
              <div className="border-t border-b border-dashed border-gray-300 py-2 my-2 space-y-1">
                 {completedOrder.items?.map(item => (
                   <div key={item.id} className="flex justify-between">
                     <span>{item.quantity}x {item.product?.productName || item.combo?.comboName}</span>
                     <span>₹{Number(item.totalPrice).toFixed(2)}</span>
                   </div>
                 ))}
              </div>
              <div className="flex justify-between font-bold">
                <span>TOTAL:</span>
                <span>₹{Number(completedOrder.netAmount).toFixed(2)}</span>
              </div>
              <p className="text-center mt-4 text-xs text-gray-500">Thank you for dining with us!</p>
            </div>

            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setCompletedOrder(null)}
                className="flex-1 py-2.5 border-2 border-border rounded-xl text-secondary font-bold hover:bg-surface transition-colors"
              >
                Close
              </button>
              <button 
                onClick={handlePrint}
                className="flex-1 py-2.5 bg-primary hover:bg-orangeDark text-white font-bold rounded-xl shadow-sm transition-colors flex justify-center items-center gap-2"
              >
                <Printer size={18} />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal for UPI */}
      <PaymentModal 
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        order={pendingUPIOrder}
        onSuccess={handleUPIPaymentSuccess}
      />
    </div>
  );
};

export default POS;
