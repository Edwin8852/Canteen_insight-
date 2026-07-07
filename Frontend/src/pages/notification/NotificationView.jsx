import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { io } from 'socket.io-client';
import { 
  Bell, CheckCircle2, Trash2, Filter, Mail, MailOpen, 
  AlertTriangle, ShoppingCart, Info, CheckCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const fetchNotifications = async () => {
  const response = await api.get('/notifications');
  return response.data.data || [];
};

const markAsRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

const markAllAsRead = async () => {
  const response = await api.patch('/notifications/read-all');
  return response.data;
};

const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

const NotificationView = () => {
  const [filter, setFilter] = useState('All'); // 'All' | 'Unread'
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = io(BASE_URL.replace('/api', ''));
    const events = ['order_started', 'order_ready', 'order_delayed', 'order_paused', 'order_resumed', 'new_order'];
    
    events.forEach(event => {
      socket.on(event, () => {
        queryClient.invalidateQueries(['notifications']);
      });
    });

    return () => socket.disconnect();
  }, [queryClient]);

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  });

  const readMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
    }
  });

  const readAllMutation = useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      toast.success('All notifications marked as read');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      toast.success('Notification deleted');
    }
  });

  const filteredNotifications = useMemo(() => {
    return notifications.filter(notif => {
      if (filter === 'Unread' && notif.isRead) return false;
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getIcon = (type) => {
    switch(type) {
      case 'NEW_ORDER':
      case 'ORDER_UPDATE': return <ShoppingCart size={20} className="text-blue-500" />;
      case 'ALERT': 
      case 'SYSTEM': return <AlertTriangle size={20} className="text-red-500" />;
      default: return <Info size={20} className="text-slate-500" />;
    }
  };

  const getBgColor = (type, isRead) => {
    if (isRead) return 'bg-white border-slate-100';
    switch(type) {
      case 'NEW_ORDER':
      case 'ORDER_UPDATE': return 'bg-blue-50 border-blue-100 shadow-sm shadow-blue-100/50';
      case 'ALERT': 
      case 'SYSTEM': return 'bg-red-50 border-red-100 shadow-sm shadow-red-100/50';
      default: return 'bg-slate-50 border-slate-200';
    }
  };

  if (isLoading) return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-white shadow-sm shrink-0 rounded-b-3xl mb-4 z-10 border-b border-gray-100 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Bell className="text-primary" size={32} />
            Notifications
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            You have <span className="text-primary font-bold">{unreadCount}</span> unread alerts
          </p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200">
            <button 
              onClick={() => setFilter('All')}
              className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${filter === 'All' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilter('Unread')}
              className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors flex items-center gap-2 ${filter === 'Unread' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Unread
              {unreadCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
          
          <button 
            onClick={() => readAllMutation.mutate()}
            disabled={unreadCount === 0 || readAllMutation.isLoading}
            className="px-4 py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-primary hover:bg-orange-50 font-bold rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCheck size={18} /> Mark all read
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-3">
          {filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-slate-400">
              <MailOpen size={64} className="mb-4 opacity-30" />
              <p className="font-semibold text-lg text-slate-500">All caught up!</p>
              <p className="text-sm">No notifications to display.</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`p-4 rounded-2xl border flex gap-4 transition-all duration-300 group ${getBgColor(notif.type, notif.isRead)}`}
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center shadow-sm ${notif.isRead ? 'bg-slate-100' : 'bg-white'}`}>
                  {getIcon(notif.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className={`font-bold truncate ${notif.isRead ? 'text-slate-600' : 'text-slate-900'}`}>
                      {notif.title}
                    </h4>
                    <span className="text-xs font-semibold text-slate-400 shrink-0 whitespace-nowrap">
                      {new Date(notif.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 line-clamp-2 ${notif.isRead ? 'text-slate-500' : 'text-slate-700'}`}>
                    {notif.message}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {!notif.isRead && (
                    <button 
                      onClick={() => readMutation.mutate(notif.id)}
                      title="Mark as read"
                      className="p-2 text-primary bg-primary/10 hover:bg-primary/20 rounded-xl transition-colors"
                    >
                      <CheckCircle2 size={18} />
                    </button>
                  )}
                  <button 
                    onClick={() => deleteMutation.mutate(notif.id)}
                    title="Delete"
                    className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationView;
