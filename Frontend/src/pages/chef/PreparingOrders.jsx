import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import {
  Clock, CheckCircle, AlertTriangle, Play, Pause, FastForward, XCircle, Search, Filter, RefreshCw
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const fetchChefOrders = async () => {
  const response = await api.get('/orders/chef');
  return response.data.data;
};

const actionOrder = async ({ id, action, payload }) => {
  const response = await api.patch(`/orders/${id}/${action}`, payload);
  return response.data.data;
};

const LiveTimer = ({ startTime, isPaused, delayedTime, status }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (status !== 'Preparing' || isPaused) return;
    
    const interval = setInterval(() => {
      const now = new Date();
      const start = new Date(startTime);
      const diffInSeconds = Math.floor((now - start) / 1000);
      setElapsed(diffInSeconds);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, isPaused, status]);

  if (!startTime) return <span>--:--</span>;

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;

  let color = 'text-green-600';
  if (minutes >= 10 && minutes < 15) color = 'text-yellow-500';
  if (minutes >= 15) color = 'text-red-500';

  return (
    <span className={`font-mono font-bold ${color}`}>
      {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
    </span>
  );
};

const PreparingOrders = () => {
  const queryClient = useQueryClient();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All'); // All, Assigned, Preparing
  const [filterPriority, setFilterPriority] = useState('All'); // All, Normal, High, Rush
  const [sortBy, setSortBy] = useState('Newest');

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Socket
  useEffect(() => {
    const socket = io(BASE_URL.replace('/api', ''));
    socket.on('order_started', () => { queryClient.invalidateQueries(['chefOrders']); toast('An order started preparing.', { icon: '🍳' }); });
    socket.on('order_ready', () => { queryClient.invalidateQueries(['chefOrders']); });
    socket.on('order_delayed', () => { queryClient.invalidateQueries(['chefOrders']); });
    socket.on('order_paused', () => { queryClient.invalidateQueries(['chefOrders']); });
    socket.on('order_resumed', () => { queryClient.invalidateQueries(['chefOrders']); });
    socket.on('new_order', () => { queryClient.invalidateQueries(['chefOrders']); toast.success('New order assigned!'); });

    return () => socket.disconnect();
  }, [queryClient]);

  const { data: orders = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['chefOrders'],
    queryFn: fetchChefOrders,
  });

  const mutation = useMutation({
    mutationFn: actionOrder,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['chefOrders']);
      toast.success(`Order ${variables.action} successful!`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  });

  // Filter and Sort
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      if (order.status !== 'Assigned' && order.status !== 'Preparing') return false;
      
      const searchMatch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (order.customerName && order.customerName.toLowerCase().includes(searchTerm.toLowerCase()));
      const statusMatch = filterStatus === 'All' || order.status === filterStatus;
      const priorityMatch = filterPriority === 'All' || order.priority === filterPriority;
      
      return searchMatch && statusMatch && priorityMatch;
    }).sort((a, b) => {
      // Rush orders always first if sort is default
      if (a.priority === 'Rush' && b.priority !== 'Rush') return -1;
      if (a.priority !== 'Rush' && b.priority === 'Rush') return 1;

      if (sortBy === 'Newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'Oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      return 0;
    });
  }, [orders, searchTerm, filterStatus, filterPriority, sortBy]);

  // Stats for chart
  const completedToday = orders.filter(o => o.status === 'Ready' || o.status === 'Completed').length;
  const preparingCount = orders.filter(o => o.status === 'Preparing').length;
  const chartData = [
    { name: 'Completed', value: completedToday, fill: '#10B981' },
    { name: 'Preparing', value: preparingCount, fill: '#F59E0B' },
    { name: 'Assigned', value: orders.filter(o => o.status === 'Assigned').length, fill: '#3B82F6' },
    { name: 'Delayed', value: orders.filter(o => o.delayedTime > 0).length, fill: '#EF4444' }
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
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Kitchen KDS</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-200">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Kitchen Active
            </span>
            <span className="text-sm font-medium text-slate-500 flex items-center gap-1">
              <Clock size={14} /> {currentTime.toLocaleTimeString()}
            </span>
          </div>
        </div>

        <div className="flex gap-4 items-center">
          <div className="text-center px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Preparing</p>
            <p className="text-2xl font-black text-orange-500">{preparingCount}</p>
          </div>
          <div className="text-center px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Completed</p>
            <p className="text-2xl font-black text-green-500">{completedToday}</p>
          </div>
          <button onClick={() => refetch()} className="p-3 bg-white text-slate-400 hover:text-primary hover:bg-orange-50 rounded-xl transition-all shadow-sm border border-slate-200">
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden px-4 pb-4 gap-4">
        
        {/* Left Column: Filters and Queue */}
        <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          
          {/* Filters */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-3 items-center shrink-0">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search Token or Customer..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm font-medium"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            
            <select className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Assigned">Assigned</option>
              <option value="Preparing">Preparing</option>
            </select>
            
            <select className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
              <option value="All">All Priority</option>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Rush">Rush</option>
            </select>
            
            <select className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
            </select>
          </div>

          {/* Queue Grid */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <CheckCircle size={48} className="mb-4 opacity-50" />
                <p className="font-semibold text-lg">No active orders</p>
                <p className="text-sm">Time for a coffee break! ☕</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredOrders.map(order => (
                  <div key={order.id} className={`
                    bg-white rounded-2xl border-2 flex flex-col overflow-hidden transition-all duration-300
                    ${order.priority === 'Rush' ? 'border-red-200 shadow-red-100' : 'border-slate-100 hover:border-primary/30'}
                    ${order.status === 'Preparing' ? 'shadow-lg' : 'shadow-sm'}
                  `}>
                    
                    {/* Card Header */}
                    <div className={`p-4 flex justify-between items-start border-b ${order.priority === 'Rush' ? 'bg-red-50/50 border-red-100' : 'bg-slate-50/50 border-slate-100'}`}>
                      <div>
                        <h3 className="text-2xl font-black text-slate-800">{order.orderNumber.substring(0,8)}</h3>
                        <p className="text-xs font-semibold text-slate-500 flex items-center gap-1 mt-1">
                          <span className={`px-2 py-0.5 rounded text-white ${order.priority === 'Rush' ? 'bg-red-500' : order.priority === 'High' ? 'bg-orange-500' : 'bg-slate-400'}`}>
                            {order.priority || 'Normal'}
                          </span>
                          <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600">
                            {order.orderType || 'Dine In'}
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <LiveTimer startTime={order.startTime} isPaused={order.isPaused} delayedTime={order.delayedTime} status={order.status} />
                        <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">{order.status}</p>
                      </div>
                    </div>

                    {/* Card Body - Items */}
                    <div className="p-4 flex-1 overflow-y-auto">
                      <ul className="space-y-3">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex gap-3 text-sm font-medium text-slate-700 items-start">
                            <span className="w-6 h-6 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                              {item.quantity}
                            </span>
                            <div className="flex-1">
                              <span className="font-bold text-slate-800">{item.product?.productName || item.combo?.comboName}</span>
                              {item.specialInstructions && (
                                <p className="text-xs font-semibold text-orange-600 mt-0.5 flex items-center gap-1">
                                  <AlertTriangle size={12} /> {item.specialInstructions}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Card Footer - Actions */}
                    <div className="p-3 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-2">
                      {order.status === 'Assigned' && (
                        <button 
                          onClick={() => mutation.mutate({ id: order.id, action: 'start' })}
                          disabled={mutation.isLoading}
                          className="col-span-2 py-2.5 bg-primary text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-orangeDark transition-colors"
                        >
                          <Play size={18} fill="currentColor" /> Start Preparing
                        </button>
                      )}
                      
                      {order.status === 'Preparing' && (
                        <>
                          <button 
                            onClick={() => mutation.mutate({ id: order.id, action: 'ready' })}
                            className="col-span-2 py-2.5 bg-green-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-green-600 transition-colors"
                          >
                            <CheckCircle size={18} /> Mark Ready
                          </button>
                          
                          <button 
                            onClick={() => mutation.mutate({ id: order.id, action: order.isPaused ? 'resume' : 'pause' })}
                            className={`py-2 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors ${
                              order.isPaused ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {order.isPaused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
                            {order.isPaused ? 'Resume' : 'Pause'}
                          </button>
                          
                          <button 
                            onClick={() => mutation.mutate({ id: order.id, action: 'delay', payload: { delayMinutes: 5 } })}
                            className="py-2 bg-white border border-slate-200 text-red-500 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-red-50 transition-colors"
                          >
                            <FastForward size={16} fill="currentColor" /> +5m Delay
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Chart & Summary */}
        <div className="w-80 hidden lg:flex flex-col gap-4">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="font-black text-slate-800 mb-4">Performance</h3>
            <div className="h-48">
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
          
          <div className="flex-1 bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="font-black text-slate-800 mb-4">Recent Alerts</h3>
            <div className="space-y-3">
              {/* Dummy Alerts to showcase UI */}
              <div className="p-3 bg-red-50 text-red-700 rounded-2xl text-sm font-semibold border border-red-100">
                ⚠️ Inventory Low: Filter Coffee
              </div>
              <div className="p-3 bg-yellow-50 text-yellow-700 rounded-2xl text-sm font-semibold border border-yellow-100">
                ⏱️ Order T-102 delayed by 5m
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PreparingOrders;
