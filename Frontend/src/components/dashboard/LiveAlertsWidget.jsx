import React from 'react';
import { Bell, AlertTriangle, AlertCircle, XCircle, Info, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import notificationService from '../../services/notification.service';

const formatDistanceToNow = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' mins ago';
  return 'just now';
};

const LiveAlertsWidget = ({ alerts }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const markAsReadMutation = useMutation({
    mutationFn: (id) => notificationService.markAsRead(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['alerts'] });
      await queryClient.cancelQueries({ queryKey: ['unreadNotifications'] });

      const previousAlerts = queryClient.getQueryData(['alerts']);
      
      queryClient.setQueryData(['alerts'], old => 
        old?.map(alert => alert.id === id ? { ...alert, isRead: true } : alert)
      );

      queryClient.setQueryData(['unreadNotifications'], old => 
        old?.filter(alert => alert.id !== id)
      );

      return { previousAlerts };
    },
    onError: (err, id, context) => {
      queryClient.setQueryData(['alerts'], context.previousAlerts);
      toast.error('Failed to mark as read');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
    }
  });

  const handleAlertClick = (alert) => {
    if (!alert.isRead) {
      markAsReadMutation.mutate(alert.id);
    }

    // Navigate to related module if available
    if (alert.relatedModule) {
      navigate(`/admin/${alert.relatedModule}`);
    } else {
      // Fallback navigation based on type
      switch (alert.type) {
        case 'LOW_STOCK': navigate('/admin/inventory'); break;
        case 'NEW_ORDER': navigate('/admin/orders'); break;
        case 'PAYMENT': navigate('/admin/payments'); break;
        case 'COMBO': navigate('/admin/combos'); break;
        case 'PRODUCTION': navigate('/admin/production'); break;
      }
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'LOW_STOCK': return <AlertTriangle size={18} className="text-orange-500" />;
      case 'PAYMENT': return <XCircle size={18} className="text-red-500" />;
      case 'NEW_ORDER': return <Info size={18} className="text-blue-500" />;
      default: return <AlertCircle size={18} className="text-primary" />;
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'LOW_STOCK': return 'bg-orange-50 border-orange-100 hover:border-orange-300';
      case 'PAYMENT': return 'bg-red-50 border-red-100 hover:border-red-300';
      case 'NEW_ORDER': return 'bg-blue-50 border-blue-100 hover:border-blue-300';
      default: return 'bg-surface border-border hover:border-primary/50';
    }
  };

  const unreadCount = alerts?.filter(a => !a.isRead).length || 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between bg-surface/50">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <Bell size={20} className="text-primary" />
          Live Alerts
        </h3>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {unreadCount} New
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {alerts && alerts.length > 0 ? (
          alerts.map(alert => (
            <div 
              key={alert.id} 
              onClick={() => handleAlertClick(alert)}
              className={`p-3 rounded-xl border flex gap-3 items-start transition-all cursor-pointer ${getAlertColor(alert.type)} ${!alert.isRead ? 'shadow-sm' : 'opacity-70 grayscale-[30%]'}`}
            >
              <div className="mt-0.5">
                {getAlertIcon(alert.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-sm font-bold text-secondary truncate pr-2">{alert.title}</h4>
                  <span className="text-[10px] text-textLight whitespace-nowrap">
                    {formatDistanceToNow(alert.time || alert.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-secondary/80 leading-relaxed">
                  {alert.message}
                </p>
                {!alert.isRead && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsReadMutation.mutate(alert.id);
                    }}
                    className="text-[10px] font-semibold text-primary mt-2 flex items-center gap-1 hover:underline"
                  >
                    <CheckCircle2 size={12} /> Mark as read
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-textLight">
            <CheckCircle2 size={32} className="text-green-500 mb-2 opacity-50" />
            <span className="text-sm">All caught up!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveAlertsWidget;
