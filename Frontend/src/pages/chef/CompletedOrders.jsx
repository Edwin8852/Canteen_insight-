import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { CheckCircle, Search, RefreshCw, AlertTriangle, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const fetchChefOrders = async () => {
  const response = await api.get('/orders/chef');
  return response.data.data;
};

const CompletedOrders = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('Newest');

  const { data: orders = [], isLoading, refetch } = useQuery({
    queryKey: ['chefOrders'],
    queryFn: fetchChefOrders,
  });

  // Filter for completed/ready orders
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      if (order.status !== 'Ready' && order.status !== 'Completed' && order.status !== 'Delivered') return false;
      
      const searchMatch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (order.customerName && order.customerName.toLowerCase().includes(searchTerm.toLowerCase()));
      
      return searchMatch;
    }).sort((a, b) => {
      if (sortBy === 'Newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'Oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      return 0;
    });
  }, [orders, searchTerm, sortBy]);

  const readyCount = orders.filter(o => o.status === 'Ready').length;
  const deliveredCount = orders.filter(o => o.status === 'Completed' || o.status === 'Delivered').length;

  const chartData = [
    { name: 'Ready (Waiting)', value: readyCount, fill: '#3B82F6' },
    { name: 'Completed', value: deliveredCount, fill: '#10B981' }
  ];

  if (isLoading) return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden font-sans">
      {/* Top Header Section */}
      <div className="flex items-center justify-between p-6 bg-white shadow-sm shrink-0 rounded-b-3xl mb-4 z-10 border-b border-gray-100">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Completed Orders</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Order history and pickup status</p>
        </div>

        <div className="flex gap-4 items-center">
          <div className="text-center px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Ready</p>
            <p className="text-2xl font-black text-blue-500">{readyCount}</p>
          </div>
          <div className="text-center px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Completed</p>
            <p className="text-2xl font-black text-green-500">{deliveredCount}</p>
          </div>
          <button onClick={() => refetch()} className="p-3 bg-white text-slate-400 hover:text-primary hover:bg-orange-50 rounded-xl transition-all shadow-sm border border-slate-200">
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden px-4 pb-4 gap-4">
        
        {/* Left Column: Filters and Grid */}
        <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          
          {/* Filters */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-3 items-center shrink-0">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search completed tokens..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm font-medium"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            
            <select className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
            </select>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <FileText size={48} className="mb-4 opacity-50" />
                <p className="font-semibold text-lg">No completed orders yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
                    {/* Card Header */}
                    <div className="p-4 flex justify-between items-start border-b bg-slate-50/50 border-slate-100">
                      <div>
                        <h3 className="text-xl font-black text-slate-800">{order.orderNumber.substring(0,8)}</h3>
                        <p className="text-xs font-semibold text-slate-500 mt-1">
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          order.status === 'Ready' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>

                    {/* Card Body - Items */}
                    <div className="p-4 flex-1 overflow-y-auto max-h-48">
                      <ul className="space-y-3">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex gap-2 text-sm font-medium text-slate-700 items-start">
                            <span className="w-5 h-5 shrink-0 rounded bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                              {item.quantity}
                            </span>
                            <div className="flex-1">
                              <span className="font-semibold text-slate-800">{item.product?.productName || item.combo?.comboName}</span>
                              {item.specialInstructions && (
                                <p className="text-[10px] font-semibold text-slate-500 mt-0.5 flex items-center gap-1">
                                  <AlertTriangle size={10} /> {item.specialInstructions}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Chart */}
        <div className="w-80 hidden lg:flex flex-col gap-4">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 h-64">
            <h3 className="font-black text-slate-800 mb-4">Fulfillment Status</h3>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{top:0,right:0,left:-20,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize:11, fill:'#64748b', fontWeight:'bold'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize:11, fill:'#64748b'}} />
                  <RechartsTooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius:'12px', border:'none', boxShadow:'0 4px 6px -1px rgb(0 0 0 / 0.1)', fontWeight:'bold'}} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CompletedOrders;
