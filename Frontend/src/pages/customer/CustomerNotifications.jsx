import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Bell, Check, Trash2, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const CustomerNotifications = () => {
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.get('/notifications');
      return response.data.data || [];
    }
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.patch(`/notifications/${id}/read`);
      return response.data;
    },
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const response = await api.patch('/notifications/read-all');
      return response.data;
    },
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/notifications/${id}`);
      return response.data;
    },
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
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
        <p className="text-red-500 mb-4 font-medium">Failed to load notifications.</p>
        <button onClick={() => refetch()} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl">
          <RefreshCw size={18} /> Retry
        </button>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
            <Bell className="text-primary" size={32} /> Notifications
          </h1>
          <p className="text-textLight mt-1">Stay updated on your orders and offers</p>
        </div>
        {unreadCount > 0 && (
          <button 
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            className="bg-surface text-secondary font-bold px-4 py-2 rounded-xl border border-border hover:bg-orange-50 transition-colors"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-border shadow-sm flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mb-6">
            <Bell size={48} />
          </div>
          <h2 className="text-2xl font-bold text-secondary mb-2">All caught up!</h2>
          <p className="text-textLight max-w-md">You don't have any notifications right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(notif => (
            <div 
              key={notif.id} 
              className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all ${
                notif.isRead ? 'border-border shadow-sm' : 'border-primary/30 shadow-md bg-orange-50/30'
              } flex gap-4`}
            >
              <div className="w-12 h-12 bg-orange-100 text-primary rounded-xl flex items-center justify-center shrink-0">
                <Bell size={24} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h3 className={`font-bold text-base ${notif.isRead ? 'text-secondary' : 'text-primary'}`}>
                    {notif.title}
                  </h3>
                  <span className="text-xs text-textLight whitespace-nowrap">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className={`text-sm mt-1 ${notif.isRead ? 'text-textLight' : 'text-secondary font-medium'}`}>
                  {notif.message}
                </p>
                
                <div className="flex gap-3 mt-3">
                  {!notif.isRead && (
                    <button 
                      onClick={() => markAsReadMutation.mutate(notif.id)}
                      className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <Check size={14} /> Mark Read
                    </button>
                  )}
                  <button 
                    onClick={() => deleteMutation.mutate(notif.id)}
                    className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerNotifications;
