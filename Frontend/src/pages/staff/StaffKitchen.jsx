import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getKitchenQueue } from '../../services/chef.service';
import { ChefHat, Loader2 } from 'lucide-react';

const StaffKitchen = () => {
  const { data: queue = [], isLoading } = useQuery({
    queryKey: ['kitchenQueue'],
    queryFn: getKitchenQueue,
    refetchInterval: 10000
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Kitchen Status</h1>
          <p className="text-textLight">Live view of kitchen operations</p>
        </div>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-orange-50 border border-orange-200 p-6 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center gap-2"><ChefHat size={20}/> Waiting</h3>
            <div className="space-y-3">
              {queue.filter(q => q.status === 'Waiting').map(token => (
                <div key={token.id} className="bg-white p-3 rounded-xl shadow-sm border border-orange-100">
                  <p className="font-bold text-orange-700">Token #{token.tokenNumber}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-6 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2"><ChefHat size={20}/> Preparing</h3>
            <div className="space-y-3">
              {queue.filter(q => q.status === 'Preparing').map(token => (
                <div key={token.id} className="bg-white p-3 rounded-xl shadow-sm border border-blue-100">
                  <p className="font-bold text-blue-700">Token #{token.tokenNumber}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 p-6 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-green-800 mb-4 flex items-center gap-2"><ChefHat size={20}/> Ready</h3>
            <div className="space-y-3">
              {queue.filter(q => q.status === 'Ready').map(token => (
                <div key={token.id} className="bg-white p-3 rounded-xl shadow-sm border border-green-100">
                  <p className="font-bold text-green-700">Token #{token.tokenNumber}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffKitchen;
