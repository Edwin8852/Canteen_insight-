import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Gift, Plus, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerCombos = () => {
  const queryClient = useQueryClient();

  const { data: combos = [], isLoading } = useQuery({
    queryKey: ['activeCombos'],
    queryFn: async () => {
      const response = await api.get('/combos');
      const combosList = response.data.data || [];
      return combosList.filter(c => c.status === 'Active');
    }
  });

  const addToCartMutation = useMutation({
    mutationFn: async (comboId) => {
      const response = await api.post('/cart', { comboId, quantity: 1 });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Combo added to cart');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
    }
  });

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-secondary">Combo Offers</h1>
        <p className="text-textLight mt-1">Get more for less with our curated combos</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="animate-spin text-primary" size={48} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {combos.map(combo => (
            <div key={combo.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-border flex flex-col sm:flex-row hover:shadow-lg transition-all group">
              <div className="h-48 w-full bg-surface relative overflow-hidden">
                <img 
                  src={combo.image ? `http://localhost:5000/${combo.image.startsWith('/') ? combo.image.substring(1) : combo.image}` : 'https://placehold.co/600x400/E9CFB0/EB5D3B?text=No+Image'} 
                  alt={combo.comboName} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg transform -rotate-2">
                  Save ₹{combo.originalPrice - combo.price}!
                </div>
              </div>
              
              <div className="p-6 sm:w-3/5 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-secondary text-xl mb-2">{combo.comboName}</h3>
                  <div className="space-y-1 mb-4">
                    {combo.products?.map((prod, idx) => (
                      <p key={idx} className="text-sm text-textLight flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-accent rounded-full inline-block"></span>
                        {prod.productName}
                      </p>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-4">
                  <div>
                    <p className="text-sm text-textLight line-through">₹{combo.originalPrice}</p>
                    <p className="font-extrabold text-primary text-2xl">₹{combo.price}</p>
                  </div>
                  
                  <button
                    onClick={() => addToCartMutation.mutate(combo.id)}
                    disabled={combo.status !== 'Active' || addToCartMutation.isPending}
                    className="bg-primary hover:bg-orange-600 text-white shadow-md shadow-primary/30 font-bold py-3 px-5 rounded-xl flex justify-center items-center gap-2 transition-all disabled:opacity-50 hover:-translate-y-1"
                  >
                    {addToCartMutation.isPending && addToCartMutation.variables === combo.id ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <>
                        <Plus size={20} /> Add
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {combos.length === 0 && (
            <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-white rounded-3xl border border-border border-dashed">
              <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center text-accent mb-4">
                <Gift size={40} />
              </div>
              <h3 className="text-xl font-bold text-secondary mb-2">No Active Combos</h3>
              <p className="text-textLight">Check back later for exciting new combo offers!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerCombos;
