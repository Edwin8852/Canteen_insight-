import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { 
  ClipboardList, Clock, CheckCircle2, TrendingUp, AlertTriangle, 
  Search, Filter, ChevronDown, User, Phone, PlayCircle, Eye, 
  Hourglass, ArrowUp, ArrowDown, Activity, Bell, Flame
} from 'lucide-react';
import toast from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ChefDashboard = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('Accepted');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['chefOrders'],
    queryFn: async () => {
      const response = await api.get('/orders/chef');
      return response.data.data;
    },
    refetchInterval: 10000
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }) => {
      const res = await api.patch(`/orders/${orderId}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Order status updated');
      queryClient.invalidateQueries(['chefOrders']);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-orange-500 border-t-transparent animate-spin"></div>
          <p className="font-bold text-gray-500">Loading Kitchen KDS...</p>
        </div>
      </div>
    );
  }

  // Derived Stats
  const acceptedOrders = orders.filter(o => o.status === 'Accepted');
  const preparingOrders = orders.filter(o => o.status === 'Preparing');
  const readyOrders = orders.filter(o => o.status === 'Ready');
  const rushOrdersCount = orders.filter(o => {
    const waitTime = (new Date() - new Date(o.createdAt)) / 60000;
    return waitTime > 15 && o.status !== 'Completed' && o.status !== 'Ready';
  }).length;

  const filteredOrders = orders.filter(order => {
    if (order.status !== activeTab) return false;
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        order.token?.tokenNumber?.toLowerCase().includes(searchLower) ||
        order.orderNumber?.toLowerCase().includes(searchLower) ||
        order.creator?.name?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  // Helper for Wait Time
  const getWaitTime = (createdAt) => {
    const diffMs = new Date() - new Date(createdAt);
    const mins = Math.floor(diffMs / 60000);
    const secs = Math.floor((diffMs % 60000) / 1000);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getWaitTimeMins = (createdAt) => {
    return Math.floor((new Date() - new Date(createdAt)) / 60000);
  };

  // Mock Data for Charts
  const performanceData = [
    { time: '12 AM', value: 0 }, { time: '4 AM', value: 5 }, { time: '8 AM', value: 25 }, 
    { time: '12 PM', value: 20 }, { time: '4 PM', value: 35 }, { time: '8 PM', value: 15 }
  ];

  return (
    <div className="space-y-6 pb-20 font-sans text-gray-800">
      
      {/* Top Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Accepted */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-xl flex items-center justify-center">
            <ClipboardList size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold mb-0.5">Accepted</p>
            <p className="text-2xl font-black leading-none">{acceptedOrders.length}</p>
            <p className="text-[10px] text-gray-400 font-medium">Orders</p>
          </div>
        </div>
        {/* Preparing */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold mb-0.5">Preparing</p>
            <p className="text-2xl font-black leading-none">{preparingOrders.length}</p>
            <p className="text-[10px] text-gray-400 font-medium">Orders</p>
          </div>
        </div>
        {/* Ready */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold mb-0.5">Ready</p>
            <p className="text-2xl font-black leading-none">{readyOrders.length}</p>
            <p className="text-[10px] text-gray-400 font-medium">Orders</p>
          </div>
        </div>
        {/* Completed Today (Mock) */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 text-green-500 rounded-xl flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold mb-0.5">Completed Today</p>
            <p className="text-2xl font-black leading-none">42</p>
            <p className="text-[10px] text-gray-400 font-medium">Orders</p>
          </div>
        </div>
        {/* Avg Prep Time (Mock) */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold mb-0.5">Avg. Prep Time</p>
            <p className="text-2xl font-black leading-none">12</p>
            <p className="text-[10px] text-gray-400 font-medium">Min</p>
          </div>
        </div>
        {/* Rush Orders */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-xl flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold mb-0.5">Rush Orders</p>
            <p className="text-2xl font-black leading-none">{rushOrdersCount}</p>
            <p className="text-[10px] text-gray-400 font-medium">Orders</p>
          </div>
        </div>
      </div>

      {/* Main KDS Area */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
        
        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Kitchen Display System</h2>
            <p className="text-xs text-gray-500 mt-1">Real-time order management</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search by token or customer..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50">
              <Filter size={16} /> Filters
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50">
              Newest First <ChevronDown size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 border-b border-gray-100 mb-6">
          {[
            { id: 'Accepted', label: 'Accepted', count: acceptedOrders.length },
            { id: 'Preparing', label: 'Preparing', count: preparingOrders.length },
            { id: 'Ready', label: 'Ready', count: readyOrders.length },
            { id: 'Completed', label: 'Completed', count: 0, hideCount: true }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 font-bold text-sm flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === tab.id 
                  ? 'border-orange-500 text-orange-500' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label} 
              {!tab.hideCount && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  activeTab === tab.id ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Order Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative">
          {filteredOrders.length === 0 ? (
            <div className="col-span-full py-20 text-center text-gray-400 flex flex-col items-center">
              <ClipboardList size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-medium">No orders in this queue.</p>
            </div>
          ) : (
            filteredOrders.map(order => {
              const waitMins = getWaitTimeMins(order.createdAt);
              const isRush = waitMins > 15;
              const isHighPriority = waitMins > 10 && waitMins <= 15;
              
              return (
                <div key={order.id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col relative overflow-hidden">
                  
                  {/* Priority Strip */}
                  <div className={`absolute top-0 left-0 w-full h-1 ${
                    isRush ? 'bg-red-500' : isHighPriority ? 'bg-orange-400' : 'bg-transparent'
                  }`}></div>

                  {/* Card Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      {isRush && (
                        <div className="bg-red-50 text-red-600 text-[10px] font-black tracking-wider px-2 py-1 rounded w-fit mb-2 flex items-center gap-1">
                          RUSH ORDER <Flame size={10} />
                        </div>
                      )}
                      {isHighPriority && (
                        <div className="bg-orange-50 text-orange-600 text-[10px] font-black tracking-wider px-2 py-1 rounded w-fit mb-2 flex items-center gap-1">
                          HIGH PRIORITY <Flame size={10} />
                        </div>
                      )}
                      <h3 className="text-2xl font-black text-gray-900 leading-none mb-2">
                        {order.token?.tokenNumber ? `T-${order.token.tokenNumber}` : order.orderNumber}
                      </h3>
                      <span className="bg-orange-50 text-orange-600 text-[10px] font-bold px-2 py-0.5 rounded">
                        Dine In
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Customer Info */}
                  <div className="mb-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                      <User size={12} className="text-gray-400" /> 
                      {order.creator?.name || 'Walk-in'}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                      <Phone size={10} className="text-gray-400" />
                      +91 00000 00000
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="border-t border-b border-gray-100 py-3 mb-4 flex-1">
                    <p className="text-[10px] text-gray-400 font-bold mb-2">Items ({order.items?.length || 0})</p>
                    <ul className="space-y-2">
                      {order.items?.map((item, idx) => (
                        <li key={idx} className="flex items-start text-xs font-bold text-gray-800">
                          <span className="w-5">{item.quantity}</span>
                          <div className="flex-1">
                            {item.product ? item.product.productName : item.combo?.comboName}
                            {/* Fake Modifier for UI mapping */}
                            {idx === 0 && <span className="block text-[10px] text-orange-500 font-medium mt-0.5">• No Onion</span>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Totals & Action */}
                  <div className="mt-auto">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs text-gray-500 font-bold">Total</span>
                      <span className="text-orange-500 font-black text-sm">₹{Number(order.netAmount).toFixed(2)}</span>
                    </div>
                    
                    {order.status === 'Accepted' && (
                      <button 
                        onClick={() => updateStatusMutation.mutate({ orderId: order.id, status: 'Preparing' })}
                        disabled={updateStatusMutation.isPending}
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all"
                      >
                        <PlayCircle size={16} /> Start Preparing
                      </button>
                    )}
                    {order.status === 'Preparing' && (
                      <button 
                        onClick={() => updateStatusMutation.mutate({ orderId: order.id, status: 'Ready' })}
                        disabled={updateStatusMutation.isPending}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 shadow-md shadow-green-500/20 transition-all"
                      >
                        <CheckCircle2 size={16} /> Mark as Ready
                      </button>
                    )}
                    {order.status === 'Ready' && (
                      <button 
                        onClick={() => updateStatusMutation.mutate({ orderId: order.id, status: 'Completed' })}
                        disabled={updateStatusMutation.isPending}
                        className="w-full bg-gray-900 hover:bg-black text-white font-bold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 shadow-md transition-all"
                      >
                        <CheckCircle2 size={16} /> Complete Order
                      </button>
                    )}

                    <button className="w-full mt-2 text-xs font-bold text-gray-500 hover:text-gray-800 flex items-center justify-center gap-1 py-1.5">
                      <Eye size={12} /> View Details
                    </button>

                    <div className="mt-3 text-center text-xs font-bold text-orange-500 flex items-center justify-center gap-1.5 bg-orange-50 py-1.5 rounded-md">
                      <Hourglass size={12} /> Wait Time: {getWaitTime(order.createdAt)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Kitchen Performance Today</h3>
            <div className="px-3 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-600 flex items-center gap-1">
              Today <ChevronDown size={12} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Orders Completed</p>
              <p className="text-2xl font-black text-gray-900 mb-1">42</p>
              <p className="text-[10px] font-bold text-green-500 flex items-center gap-0.5"><ArrowUp size={10}/> 12% vs yesterday</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">On Time</p>
              <p className="text-2xl font-black text-gray-900 mb-1">38</p>
              <p className="text-[10px] font-bold text-green-500 flex items-center gap-0.5"><ArrowUp size={10}/> 90.5%</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Delayed</p>
              <p className="text-2xl font-black text-gray-900 mb-1">4</p>
              <p className="text-[10px] font-bold text-red-500 flex items-center gap-0.5"><ArrowDown size={10}/> 9.5%</p>
            </div>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} dx={-10} />
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Line type="monotone" dataKey="value" stroke="#f97316" strokeWidth={3} dot={{r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Popular Items */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Popular Items Today</h3>
            <button className="text-xs font-bold text-gray-500 hover:text-gray-800 border border-gray-200 px-3 py-1 rounded-lg">View All</button>
          </div>
          <div className="space-y-5">
            {[
              { id: 1, name: 'Masala Dosa', orders: '23 orders', pct: '35%', w: 'w-[35%]' },
              { id: 2, name: 'Filter Coffee', orders: '18 orders', pct: '27%', w: 'w-[27%]' },
              { id: 3, name: 'Tea', orders: '15 orders', pct: '20%', w: 'w-[20%]' },
              { id: 4, name: 'Veg Puff', orders: '12 orders', pct: '18%', w: 'w-[18%]' },
            ].map(item => (
              <div key={item.id} className="flex items-center gap-4">
                <div className="w-6 h-6 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center text-xs font-bold">
                  {item.id}
                </div>
                <div className="w-24">
                  <p className="text-xs font-bold text-gray-900">{item.name}</p>
                  <p className="text-[10px] text-gray-500">{item.orders}</p>
                </div>
                <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full bg-orange-500 rounded-full ${item.w}`}></div>
                </div>
                <span className="text-xs font-bold text-gray-500 w-8 text-right">{item.pct}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Kitchen Alerts</h3>
            <button className="text-xs font-bold text-gray-500 hover:text-gray-800 border border-gray-200 px-3 py-1 rounded-lg">View All</button>
          </div>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                <AlertTriangle size={14} />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-gray-900"><span className="text-orange-600">Sambar</span> is running low</p>
                <p className="text-[10px] text-gray-500">Only 1.2 L remaining</p>
              </div>
              <span className="text-[10px] font-bold text-gray-400">2m ago</span>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center shrink-0">
                <Bell size={14} />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-gray-900">Dosa Batter is critical</p>
                <p className="text-[10px] text-gray-500">Only 500 ml remaining</p>
              </div>
              <span className="text-[10px] font-bold text-gray-400">5m ago</span>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-green-50 text-green-500 flex items-center justify-center shrink-0">
                <CheckCircle2 size={14} />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-gray-900">All systems running well</p>
                <p className="text-[10px] text-gray-500">Kitchen is all good!</p>
              </div>
              <span className="text-[10px] font-bold text-gray-400">10m ago</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ChefDashboard;
