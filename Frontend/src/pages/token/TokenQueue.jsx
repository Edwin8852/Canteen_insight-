import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tokenService } from '../../services/token.service';
import { comboService } from '../../services/comboService';
import toast from 'react-hot-toast';

const TokenQueue = () => {
  const queryClient = useQueryClient();
  
  const { data: allTokens = [], isLoading: tokensLoading } = useQuery({
    queryKey: ['dailyTokens'],
    queryFn: tokenService.getDailyTokens,
    refetchInterval: 10000 // auto-refresh every 10 seconds
  });

  const { data: combos = [], isLoading: combosLoading } = useQuery({
    queryKey: ['combos'],
    queryFn: comboService.getAllCombos
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => tokenService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['dailyTokens']);
      toast.success('Token status updated');
    },
    onError: () => toast.error('Failed to update token')
  });

  const tokens = {
    waiting: allTokens.filter(t => t.status === 'Waiting'),
    preparing: allTokens.filter(t => t.status === 'Preparing'),
    ready: allTokens.filter(t => t.status === 'Ready'),
    delivered: allTokens.filter(t => t.status === 'Delivered')
  };

  const handleStatusChange = (e, token, newStatus) => {
    e.stopPropagation();
    updateMutation.mutate({ id: token.id, status: newStatus });
  };

  const getTimeAgo = (dateStr) => {
    const diff = Math.floor((new Date() - new Date(dateStr)) / 60000);
    if (diff < 1) return 'Just now';
    if (diff === 1) return '1 min ago';
    if (diff < 60) return `${diff} mins ago`;
    return `${Math.floor(diff / 60)} hrs ago`;
  };

  const Column = ({ title, items, colorClass }) => (
    <div className="bg-white rounded-xl shadow-sm border border-border p-4 flex flex-col h-[600px]">
      <h3 className={`font-bold text-lg mb-4 pb-2 border-b-2 ${colorClass}`}>{title} ({items.length})</h3>
      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
        {items.length === 0 ? (
          <div className="text-center text-textLight mt-10">No active tokens</div>
        ) : (
          items.map(t => (
            <div 
              key={t.id} 
              className="bg-surface bg-opacity-30 p-4 rounded-lg border border-border flex flex-col gap-3 transition-shadow hover:shadow-md"
            >
              <div className="flex justify-between items-start border-b border-border pb-2">
                <div>
                  <span className="font-bold text-secondary text-2xl">T-{t.tokenNumber}</span>
                  <p className="text-xs text-textLight">{getTimeAgo(t.createdAt)}</p>
                </div>
                {t.order && (
                  <div className="text-right">
                    <p className="font-bold text-primary">₹{Number(t.order.netAmount).toFixed(2)}</p>
                    <p className="text-xs text-secondary font-semibold">{t.order.items?.reduce((acc, i) => acc + i.quantity, 0) || 0} Items</p>
                  </div>
                )}
              </div>
              
              {/* Items List for Kitchen */}
              <div className="py-1 border-b border-border/50 max-h-32 overflow-y-auto custom-scrollbar">
                {t.order?.items?.map(i => {
                  const comboDetails = i.comboId ? combos.find(c => c.id === i.comboId) : null;
                  return (
                    <div key={i.id} className="mb-2 last:mb-0">
                      <div className="flex items-start text-secondary text-sm">
                        <span className="font-bold mr-2 text-primary">{i.quantity}x</span> 
                        <span className="font-medium leading-tight">
                          {i.product?.productName || i.combo?.comboName}
                        </span>
                        {i.comboId && <span className="bg-primary/20 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded ml-2 whitespace-nowrap h-min mt-0.5">COMBO</span>}
                      </div>
                      {comboDetails && comboDetails.products && (
                        <div className="text-[11px] text-textLight ml-6 mt-0.5">
                          <span className="font-semibold">Includes:</span> {comboDetails.products.map(p => p.productName).join(' + ')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 mt-1">
                {t.status === 'Waiting' && (
                  <button onClick={(e) => handleStatusChange(e, t, 'Preparing')} disabled={updateMutation.isPending} className="flex-1 bg-accent text-white text-xs font-bold py-2 rounded-lg hover:bg-yellow-500 transition-colors">
                    Start Preparing
                  </button>
                )}
                {t.status === 'Preparing' && (
                  <button onClick={(e) => handleStatusChange(e, t, 'Ready')} disabled={updateMutation.isPending} className="flex-1 bg-green-500 text-white text-xs font-bold py-2 rounded-lg hover:bg-green-600 transition-colors">
                    Mark Ready
                  </button>
                )}
                {t.status === 'Ready' && (
                  <button onClick={(e) => handleStatusChange(e, t, 'Delivered')} disabled={updateMutation.isPending} className="flex-1 bg-gray-600 text-white text-xs font-bold py-2 rounded-lg hover:bg-gray-700 transition-colors">
                    Mark Delivered
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  if (tokensLoading || combosLoading) return <div className="flex justify-center p-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Live Token Queue</h1>
          <p className="text-textLight">Real-time order fulfillment tracking.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Column title="Waiting" items={tokens.waiting} colorClass="border-red-400 text-red-600" />
        <Column title="Preparing" items={tokens.preparing} colorClass="border-accent text-accent" />
        <Column title="Ready" items={tokens.ready} colorClass="border-green-500 text-green-600" />
        <Column title="Delivered" items={tokens.delivered} colorClass="border-gray-400 text-gray-500" />
      </div>
    </div>
  );
};

export default TokenQueue;
