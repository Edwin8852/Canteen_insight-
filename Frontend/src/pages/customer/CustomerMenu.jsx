import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Search, Filter, ShoppingBag, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerMenu = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return response.data.data || [];
    }
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await api.get('/products');
      return response.data.data || [];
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

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.productName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category?.categoryName === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary">Browse Menu</h1>
          <p className="text-textLight mt-1">Discover our delicious offerings</p>
        </div>
        
        <div className="w-full md:w-auto relative">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-64 pl-10 pr-4 py-3 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textLight" size={20} />
        </div>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`px-5 py-2.5 rounded-full font-bold whitespace-nowrap transition-colors ${
            selectedCategory === 'All' ? 'bg-primary text-white shadow-md' : 'bg-white text-secondary hover:bg-surface border border-border'
          }`}
        >
          All Items
        </button>
        {categories.map(category => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.categoryName)}
            className={`px-5 py-2.5 rounded-full font-bold whitespace-nowrap transition-colors ${
              selectedCategory === category.categoryName ? 'bg-primary text-white shadow-md' : 'bg-white text-secondary hover:bg-surface border border-border'
            }`}
          >
            {category.categoryName}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin text-primary" size={48} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => {
            const remaining = product.availableQuantity || 0;
            const isOutOfStock = product.status !== 'Active' || remaining <= 0;
            const isLowStock = !isOutOfStock && remaining <= (product.minimumStock || 5);

            return (
            <div key={product.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-border hover:shadow-lg transition-all group flex flex-col">
              <div className="h-48 w-full bg-surface relative overflow-hidden">
                <img 
                  src={product.image ? `http://localhost:5000/${product.image.startsWith('/') ? product.image.substring(1) : product.image}` : 'https://placehold.co/600x400/E9CFB0/EB5D3B?text=No+Image'} 
                  alt={product.productName} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="bg-red-500 text-white font-bold px-4 py-1.5 rounded-full shadow-lg">Out of Stock</span>
                  </div>
                )}
                {isLowStock && (
                  <div className="absolute top-3 left-3 bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                    Only Few Left
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-secondary text-lg leading-tight">{product.productName}</h3>
                    <p className="font-extrabold text-primary text-lg">₹{product.price || product.sellingPrice}</p>
                  </div>
                  <p className="text-sm text-textLight mt-1">{product.category?.categoryName}</p>
                </div>
                
                <button
                  onClick={() => addToCartMutation.mutate(product.id)}
                  disabled={isOutOfStock || addToCartMutation.isPending}
                  className="w-full mt-5 bg-orange-50 hover:bg-primary hover:text-white text-primary border border-primary/20 font-bold py-3 rounded-xl flex justify-center items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group/btn"
                >
                  {addToCartMutation.isPending && addToCartMutation.variables === product.id ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                      <Plus size={20} className="group-hover/btn:scale-110 transition-transform" /> Add to Cart
                    </>
                  )}
                </button>
              </div>
            </div>
          )})}

          {filteredProducts.length === 0 && (
            <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-white rounded-3xl border border-border border-dashed">
              <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center text-textLight mb-4">
                <Search size={40} />
              </div>
              <h3 className="text-xl font-bold text-secondary mb-2">No items found</h3>
              <p className="text-textLight max-w-md">Try adjusting your search or filter to find what you're looking for.</p>
              <button 
                onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}
                className="mt-6 text-primary font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;
