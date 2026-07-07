import React, { useState, useEffect } from 'react';
import api, { BASE_URL } from '../../services/api';
import { AlertTriangle, Clock, RefreshCw, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
const LowStockAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/kitchen/alerts');
      setAlerts(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();

    const socket = io(BASE_URL.replace('/api', ''));
    socket.on('kitchen_alert_created', (newAlert) => {
      setAlerts(prev => [newAlert, ...prev.filter(a => a.id !== newAlert.id)]);
      toast('New Kitchen Alert!', { icon: '⚠️' });
    });
    
    socket.on('kitchen_alert_resolved', (alertId) => {
      setAlerts(prev => prev.filter(a => a.id !== alertId));
    });

    return () => socket.disconnect();
  }, []);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Low': return 'bg-blue-100 text-blue-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) return <div className="flex justify-center p-8"><RefreshCw className="animate-spin text-primary" size={32} /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-border">
        <AlertTriangle size={24} className="text-red-500" />
        <h1 className="text-2xl font-bold text-secondary">Kitchen Alerts</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {alerts.map(alert => (
          <div key={alert.id} className="bg-white rounded-xl shadow-md border border-border p-5 relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full ${alert.priority === 'Critical' ? 'bg-red-500' : alert.priority === 'High' ? 'bg-orange-500' : 'bg-yellow-500'}`}></div>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {alert.product?.image ? (
                  <img src={`${BASE_URL.replace('/api', '')}/${alert.product.image.replace(/\\/g, '/').replace(/^\//, '')}`} alt={alert.product.productName} className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-gray-400">
                    {alert.product?.productName?.charAt(0)}
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-secondary text-lg">{alert.product?.productName}</h3>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold mt-1 ${getPriorityColor(alert.priority)}`}>
                    {alert.priority} Priority
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 bg-surface/50 rounded-lg p-3">
              <p className="text-sm font-medium text-text">{alert.message}</p>
              <div className="mt-2 flex items-center justify-between text-xs text-textLight">
                <span className="flex items-center gap-1"><Clock size={14} /> {new Date(alert.createdAt).toLocaleTimeString()}</span>
                <span>Remaining: <strong className="text-primary">{alert.remainingQuantity}</strong></span>
              </div>
            </div>
          </div>
        ))}
        {alerts.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-dashed border-gray-300">
            <CheckCircle size={48} className="text-green-500 mb-4" />
            <h3 className="text-xl font-bold text-gray-500">All Good!</h3>
            <p className="text-gray-400">No active stock alerts in the kitchen.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LowStockAlerts;
