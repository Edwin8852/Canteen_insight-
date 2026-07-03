import React from 'react';
import { Bell, AlertTriangle, ShoppingCart, Info } from 'lucide-react';

const NotificationPanel = ({ notifications }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'LowStock': return <AlertTriangle size={18} className="text-red-500" />;
      case 'NewOrder': return <ShoppingCart size={18} className="text-blue-500" />;
      default: return <Info size={18} className="text-primary" />;
    }
  };

  const getBgClass = (type) => {
    switch (type) {
      case 'LowStock': return 'bg-red-50';
      case 'NewOrder': return 'bg-blue-50';
      default: return 'bg-orange-50';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface bg-opacity-20">
        <h3 className="text-lg font-bold text-secondary flex items-center gap-2">
          <Bell size={20} className="text-primary" />
          Live Alerts
        </h3>
        <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded-full">
          {notifications.length} New
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-textLight text-sm">All caught up!</div>
        ) : (
          <div className="space-y-2 p-2">
            {notifications.map((notif, idx) => (
              <div key={idx} className={`p-4 rounded-xl flex items-start gap-3 ${getBgClass(notif.type)} border border-transparent hover:border-border transition-colors cursor-pointer`}>
                <div className="mt-0.5">{getIcon(notif.type)}</div>
                <div>
                  <h4 className="text-sm font-semibold text-secondary">{notif.title}</h4>
                  <p className="text-xs text-textLight mt-1">{notif.message}</p>
                  <p className="text-[10px] text-gray-400 mt-2 font-medium">{new Date(notif.createdAt).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
