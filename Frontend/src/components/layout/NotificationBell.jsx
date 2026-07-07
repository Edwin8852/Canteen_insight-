import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import notificationService from '../../services/notification.service';
import { useAuth } from '../../context/AuthContext';

const formatTime = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + 'y ago';
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + 'mo ago';
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + 'd ago';
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + 'h ago';
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + 'm ago';
  return 'just now';
};

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: unreadNotifications, isLoading } = useQuery({
    queryKey: ['unreadNotifications'],
    queryFn: notificationService.getUnread,
    refetchInterval: 15000,
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id) => notificationService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['alerts'] }); // Update dashboard widgets too
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unreadNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    }
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { user } = useAuth();
  const basePath = user?.role?.toLowerCase() === 'admin' ? '/admin' : '/staff';

  const handleNotificationClick = (alert) => {
    markAsReadMutation.mutate(alert.id);
    setIsOpen(false);

    if (alert.relatedModule) {
      navigate(`${basePath}/${alert.relatedModule}`);
    } else {
      switch (alert.type) {
        case 'LOW_STOCK': navigate(`${basePath}/inventory`); break;
        case 'NEW_ORDER': navigate(`${basePath}/orders`); break;
        case 'PAYMENT': navigate(`${basePath}/payments`); break;
        case 'COMBO': navigate(`${basePath}/combos`); break;
        case 'PRODUCTION': navigate(`${basePath}/production`); break;
      }
    }
  };

  const count = unreadNotifications?.length || 0;

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-primary transition-colors focus:outline-none"
      >
        <Bell size={24} />
        {count > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-border overflow-hidden z-50">
          <div className="p-3 border-b border-border flex items-center justify-between bg-surface/50">
            <h3 className="font-bold text-secondary">Notifications</h3>
            {count > 0 && (
              <button 
                onClick={() => markAllAsReadMutation.mutate()}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-sm text-textLight animate-pulse">Loading...</div>
            ) : count > 0 ? (
              unreadNotifications.map(notification => (
                <div 
                  key={notification.id} 
                  onClick={() => handleNotificationClick(notification)}
                  className="p-3 border-b border-border hover:bg-surface transition-colors cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-sm font-bold text-secondary truncate pr-2">{notification.title}</h4>
                    <span className="text-[10px] text-textLight whitespace-nowrap">
                      {formatTime(notification.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-secondary/80 line-clamp-2">
                    {notification.message}
                  </p>
                </div>
              ))
            ) : (
              <div className="p-6 flex flex-col items-center justify-center text-textLight">
                <CheckCircle2 size={32} className="text-green-500 mb-2 opacity-50" />
                <span className="text-sm font-medium">No new notifications</span>
              </div>
            )}
          </div>
          
          <div className="p-2 border-t border-border text-center bg-surface/50">
            <button 
              onClick={() => {
                setIsOpen(false);
                navigate(`${basePath}/notifications`);
              }}
              className="text-xs font-bold text-secondary hover:text-primary transition-colors"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
