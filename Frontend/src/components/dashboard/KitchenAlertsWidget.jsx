import React, { useState, useEffect } from 'react';
import api, { BASE_URL } from '../../services/api';
import { AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
const KitchenAlertsWidget = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();

    const socket = io(BASE_URL.replace('/api', ''));
    socket.on('kitchen_alert_created', (newAlert) => {
      setAlerts(prev => [newAlert, ...prev.filter(a => a.id !== newAlert.id)]);
      toast(`Kitchen Alert: ${newAlert.product?.productName} is ${newAlert.alertType}`, { icon: '⚠️' });
    });
    
    socket.on('kitchen_alert_resolved', (alertId) => {
      setAlerts(prev => prev.filter(a => a.id !== alertId));
    });

    return () => socket.disconnect();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/kitchen/alerts');
      setAlerts(response.data.data.slice(0, 5)); // Show top 5
    } catch (error) {
      console.error('Failed to fetch alerts', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      await api.put(`/kitchen/alerts/${id}/resolve`);
      toast.success('Alert resolved');
      setAlerts(prev => prev.filter(a => a.id !== id));
    } catch (error) {
      toast.error('Failed to resolve alert');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  if (loading) return <div className="p-4 bg-white rounded-xl shadow-sm animate-pulse h-64"></div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-border p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-secondary text-lg flex items-center gap-2">
          <AlertTriangle className="text-orange-500" size={20} /> Kitchen Alerts
        </h3>
        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-semibold">
          {alerts.length} Active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
        {alerts.map(alert => (
          <div key={alert.id} className={`p-3 rounded-lg border ${getPriorityColor(alert.priority)} flex flex-col gap-2`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-sm">{alert.product?.productName}</p>
                <p className="text-xs font-medium opacity-80">{alert.message}</p>
              </div>
              <span className="text-xs font-bold px-1.5 py-0.5 bg-white/50 rounded">
                Rem: {alert.remainingQuantity}
              </span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-[10px] flex items-center gap-1 opacity-70">
                <Clock size={12} /> {new Date(alert.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
              <button 
                onClick={() => handleResolve(alert.id)}
                className="text-xs bg-white text-secondary px-2 py-1 rounded hover:bg-gray-50 font-medium transition-colors border border-black/10"
              >
                Resolve
              </button>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <CheckCircle size={32} className="text-green-500 mb-2" />
            <p className="text-sm font-medium text-gray-500">Kitchen is running smoothly</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default KitchenAlertsWidget;
