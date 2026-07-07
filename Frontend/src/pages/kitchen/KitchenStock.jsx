import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api, { BASE_URL } from '../../services/api';
import { 
  Archive, AlertTriangle, Search, Activity, CheckCircle, Brain, 
  RefreshCw, TrendingUp, Package, TrendingDown, Clock, ChefHat 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';

const SkeletonCard = () => (
  <div className="bg-surface border border-border rounded-xl p-6 flex items-center justify-between animate-pulse">
    <div>
      <div className="h-4 bg-border rounded w-24 mb-4"></div>
      <div className="h-8 bg-border rounded w-16"></div>
    </div>
    <div className="w-12 h-12 bg-border rounded-xl"></div>
  </div>
);

const KitchenStock = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('stock'); // 'stock' or 'history'

  const { data: dashboard, isLoading: loadingDash } = useQuery({
    queryKey: ['kitchen-dashboard'],
    queryFn: async () => {
      const res = await api.get('/kitchen/dashboard');
      return res.data.data;
    },
    refetchInterval: 60000 // Refetch every minute as fallback
  });

  const { data: stock = [], isLoading: loadingStock } = useQuery({
    queryKey: ['kitchen-stock'],
    queryFn: async () => {
      const res = await api.get('/kitchen/stock');
      return res.data.data;
    }
  });

  const { data: history = [], isLoading: loadingHistory } = useQuery({
    queryKey: ['kitchen-stock-history'],
    queryFn: async () => {
      const res = await api.get('/kitchen/stock/history');
      return res.data.data;
    }
  });

  // Setup Socket.IO listener for real-time updates
  useEffect(() => {
    const socket = io(BASE_URL.replace('/api', ''), {
      auth: { token: localStorage.getItem('token') }
    });

    socket.on('order_ready', (order) => {
      toast.success(`Order #${order.orderNumber} Ready! Stock updated.`, { icon: '🔄' });
      queryClient.invalidateQueries({ queryKey: ['kitchen-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['kitchen-stock'] });
      queryClient.invalidateQueries({ queryKey: ['kitchen-stock-history'] });
    });

    socket.on('kitchen_stock_updated', () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen-stock'] });
      queryClient.invalidateQueries({ queryKey: ['kitchen-dashboard'] });
    });

    return () => socket.disconnect();
  }, [queryClient]);

  const filteredStock = stock.filter(item => 
    item.productName.toLowerCase().includes(search.toLowerCase()) ||
    item.category?.categoryName?.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Normal':
        return <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs font-medium">Healthy</span>;
      case 'Low Stock':
        return <span className="px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full text-xs font-medium">Low Stock</span>;
      case 'Critical':
      case 'Out of Stock':
        return <span className="px-3 py-1 bg-red-500/10 text-red-500 rounded-full text-xs font-medium">{status}</span>;
      default:
        return null;
    }
  };

  // Group history by date for the chart
  const getChartData = () => {
    if (!history.length) return [];
    
    // Group by day for the last 7 days
    const days = {};
    history.forEach(h => {
      const date = new Date(h.createdAt).toLocaleDateString();
      if (!days[date]) days[date] = { date, Prepared: 0, Sold: 0 };
      days[date].Prepared += h.preparedQuantity || 0;
      days[date].Sold += h.soldQuantity || 0;
    });
    
    return Object.values(days).slice(0, 7).reverse();
  };

  const chartData = getChartData();

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-text tracking-tight">Kitchen Stock & Analytics</h1>
          <p className="text-textLight text-sm mt-2 font-medium">Real-time inventory and consumption metrics</p>
        </div>
      </div>

      {/* Dashboard Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loadingDash ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            <div className="bg-card shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 border border-border/40 rounded-2xl p-6 flex items-center justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] -mr-8 -mt-8 transition-transform duration-500 group-hover:scale-110"></div>
              <div className="z-10">
                <p className="text-textLight text-sm font-semibold uppercase tracking-wider">Total Products</p>
                <h3 className="text-4xl font-extrabold text-text mt-2">{dashboard?.totalProducts || 0}</h3>
              </div>
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shadow-inner z-10">
                <Package className="w-7 h-7" />
              </div>
            </div>

            <div className="bg-card shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 border border-border/40 rounded-2xl p-6 flex items-center justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-[100px] -mr-8 -mt-8 transition-transform duration-500 group-hover:scale-110"></div>
              <div className="z-10">
                <p className="text-textLight text-sm font-semibold uppercase tracking-wider">Prepared Today</p>
                <h3 className="text-4xl font-extrabold text-text mt-2">{dashboard?.preparedToday || 0}</h3>
              </div>
              <div className="w-14 h-14 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center shadow-inner z-10">
                <ChefHat className="w-7 h-7" />
              </div>
            </div>

            <div className="bg-card shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 border border-border/40 rounded-2xl p-6 flex items-center justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-bl-[100px] -mr-8 -mt-8 transition-transform duration-500 group-hover:scale-110"></div>
              <div className="z-10">
                <p className="text-textLight text-sm font-semibold uppercase tracking-wider">Sold Today</p>
                <h3 className="text-4xl font-extrabold text-text mt-2">{dashboard?.soldToday || 0}</h3>
              </div>
              <div className="w-14 h-14 bg-green-500/10 text-green-500 rounded-2xl flex items-center justify-center shadow-inner z-10">
                <TrendingUp className="w-7 h-7" />
              </div>
            </div>

            <div className="bg-card shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 border border-border/40 rounded-2xl p-6 flex items-center justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-bl-[100px] -mr-8 -mt-8 transition-transform duration-500 group-hover:scale-110"></div>
              <div className="z-10">
                <p className="text-textLight text-sm font-semibold uppercase tracking-wider">Low/Out</p>
                <h3 className="text-4xl font-extrabold text-red-500 mt-2">{(dashboard?.lowStockCount || 0) + (dashboard?.outOfStockCount || 0)}</h3>
              </div>
              <div className="w-14 h-14 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center shadow-inner z-10">
                <AlertTriangle className="w-7 h-7" />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Chart Section */}
      {!loadingHistory && chartData.length > 0 && (
        <div className="bg-card shadow-sm border border-border/40 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-text mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Daily Production vs Sales
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPrepared" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="date" stroke="#888" tickLine={false} axisLine={false} />
                <YAxis stroke="#888" tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
                <Area type="monotone" dataKey="Prepared" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPrepared)" />
                <Area type="monotone" dataKey="Sold" stroke="#10b981" fillOpacity={1} fill="url(#colorSold)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-surface/30 p-1 rounded-xl w-fit border border-border/50 shadow-inner">
        <button 
          onClick={() => setActiveTab('stock')}
          className={`px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 ${activeTab === 'stock' ? 'bg-card text-primary shadow-sm' : 'text-textLight hover:text-text hover:bg-surface/50'}`}
        >
          Current Stock
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 ${activeTab === 'history' ? 'bg-card text-primary shadow-sm' : 'text-textLight hover:text-text hover:bg-surface/50'}`}
        >
          Stock History
        </button>
      </div>

      {activeTab === 'stock' ? (
        <div className="bg-card shadow-sm border border-border/40 rounded-2xl overflow-hidden flex flex-col">
          <div className="p-5 border-b border-border/50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-card">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-textLight" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-background/50 border border-border/80 rounded-xl text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-background/40 text-textLight text-xs uppercase tracking-wider border-b border-border/50">
                  <th className="p-5 font-bold">Product</th>
                  <th className="p-5 font-bold">Category</th>
                  <th className="p-5 font-bold text-center">Total Stock</th>
                  <th className="p-5 font-bold text-center">Sold Today</th>
                  <th className="p-5 font-bold text-center">Remaining Stock</th>
                  <th className="p-5 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {loadingStock ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="p-4">
                        <div className="flex gap-3 items-center">
                          <div className="w-10 h-10 bg-border rounded-lg"></div>
                          <div className="w-24 h-4 bg-border rounded"></div>
                        </div>
                      </td>
                      <td className="p-4"><div className="w-20 h-4 bg-border rounded"></div></td>
                      <td className="p-4"><div className="w-10 h-4 bg-border rounded mx-auto"></div></td>
                      <td className="p-4"><div className="w-10 h-4 bg-border rounded mx-auto"></div></td>
                      <td className="p-4"><div className="w-10 h-4 bg-border rounded mx-auto"></div></td>
                      <td className="p-4"><div className="w-16 h-6 bg-border rounded-full mx-auto"></div></td>
                    </tr>
                  ))
                ) : filteredStock.length > 0 ? (
                  filteredStock.map(item => (
                    <tr key={item.id} className="hover:bg-primary/5 transition-colors group">
                      <td className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-background shadow-sm border border-border/50 group-hover:shadow-md transition-shadow">
                            <img src={item.image ? `${BASE_URL.replace('/api', '')}/${item.image.startsWith('/') ? item.image.substring(1) : item.image}` : `https://ui-avatars.com/api/?name=${item.productName}&background=random`} alt={item.productName} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-semibold text-text">{item.productName}</p>
                            <p className="text-xs text-textLight">Min: {item.minimumStock || 5}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm">{item.category?.categoryName}</td>
                      <td className="p-4 text-center font-medium">{(item.availableQuantity || 0) + (item.soldQuantity || 0)}</td>
                      <td className="p-4 text-center font-medium text-textLight">{item.soldQuantity || 0}</td>
                      <td className="p-4 text-center font-bold text-primary">{item.availableQuantity || 0}</td>
                      <td className="p-4 text-center">{getStatusBadge(item.kitchenStatus)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="p-12 text-center text-textLight">
                      <Archive className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No products found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-card shadow-sm border border-border/40 rounded-2xl overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-background/40 text-textLight text-xs uppercase tracking-wider border-b border-border/50">
                  <th className="p-5 font-bold">Date & Time</th>
                  <th className="p-5 font-bold">Product</th>
                  <th className="p-5 font-bold">Order Token</th>
                  <th className="p-5 font-bold">Chef</th>
                  <th className="p-5 font-bold text-center">Prepared Qty</th>
                  <th className="p-5 font-bold text-center">Sold Qty</th>
                  <th className="p-5 font-bold text-center">Remaining Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {loadingHistory ? (
                   Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="p-4"><div className="w-24 h-4 bg-border rounded"></div></td>
                      <td className="p-4"><div className="w-32 h-4 bg-border rounded"></div></td>
                      <td className="p-4"><div className="w-20 h-4 bg-border rounded"></div></td>
                      <td className="p-4"><div className="w-20 h-4 bg-border rounded"></div></td>
                      <td className="p-4"><div className="w-10 h-4 bg-border rounded mx-auto"></div></td>
                      <td className="p-4"><div className="w-10 h-4 bg-border rounded mx-auto"></div></td>
                      <td className="p-4"><div className="w-10 h-4 bg-border rounded mx-auto"></div></td>
                    </tr>
                  ))
                ) : history.length > 0 ? (
                  history.map(item => (
                    <tr key={item.id} className="hover:bg-primary/5 transition-colors group">
                      <td className="p-5 text-sm text-textLight font-medium">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl overflow-hidden bg-background shadow-sm border border-border/50">
                            <img src={item.product?.image ? `${BASE_URL.replace('/api', '')}/${item.product?.image.startsWith('/') ? item.product?.image.substring(1) : item.product?.image}` : `https://ui-avatars.com/api/?name=${item.product?.productName}&background=random`} alt={item.product?.productName} className="w-full h-full object-cover" />
                          </div>
                          <span className="font-medium">{item.product?.productName}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm font-mono text-primary">{item.orderToken}</td>
                      <td className="p-4 text-sm">{item.chefName}</td>
                      <td className="p-4 text-center font-medium text-blue-500">+{item.preparedQuantity}</td>
                      <td className="p-4 text-center font-medium text-green-500">+{item.soldQuantity}</td>
                      <td className="p-4 text-center font-bold">{item.remainingQuantity}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="p-12 text-center text-textLight">
                      <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No history found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default KitchenStock;
