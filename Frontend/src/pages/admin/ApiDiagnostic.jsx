import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Loader2, CheckCircle, XCircle, RefreshCw, Activity } from 'lucide-react';

const ENDPOINTS_TO_TEST = [
  // Auth & Profiles
  { name: 'Auth Profile', url: '/auth/profile', method: 'GET' },
  { name: 'All Users (Admin/Staff)', url: '/auth/users', method: 'GET' },
  
  // Dashboard
  { name: 'Dashboard Stats', url: '/dashboard/stats', method: 'GET' },
  { name: 'Staff Dashboard', url: '/dashboard/staff', method: 'GET' },
  
  // Products & Categories
  { name: 'All Categories', url: '/categories', method: 'GET' },
  { name: 'All Products', url: '/products', method: 'GET' },
  { name: 'Product Stats', url: '/products/stats', method: 'GET' },
  { name: 'All Combos', url: '/combos', method: 'GET' },
  
  // Orders & Payments
  { name: 'All Orders', url: '/orders', method: 'GET' },
  { name: 'Chef Orders', url: '/orders/chef', method: 'GET' },
  { name: 'All Payments', url: '/payments', method: 'GET' },
  
  // Kitchen & Tokens
  { name: 'Kitchen Queue', url: '/chef/queue', method: 'GET' },
  { name: 'Daily Tokens', url: '/tokens/daily', method: 'GET' },
  
  // Customer & Cart
  { name: 'Customer Profile', url: '/customer', method: 'GET' },
  { name: 'Customer Cart', url: '/cart', method: 'GET' },
  { name: 'My Orders (Customer)', url: '/customer/my-orders', method: 'GET' },
];

const ApiDiagnostic = () => {
  const [results, setResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    setResults([]);

    const newResults = [];
    for (const endpoint of ENDPOINTS_TO_TEST) {
      const startTime = Date.now();
      try {
        const response = await api({
          method: endpoint.method,
          url: endpoint.url
        });
        
        newResults.push({
          ...endpoint,
          status: 'success',
          statusCode: response.status,
          time: Date.now() - startTime,
          data: response.data
        });
      } catch (error) {
        newResults.push({
          ...endpoint,
          status: 'error',
          statusCode: error.response?.status || 'Network Error',
          time: Date.now() - startTime,
          message: error.response?.data?.message || error.message
        });
      }
      // Update UI progressively
      setResults([...newResults]);
    }

    setIsRunning(false);
  };

  useEffect(() => {
    runTests();
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-border">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-secondary">API Diagnostic Tool</h1>
            <p className="text-textLight">Testing {ENDPOINTS_TO_TEST.length} critical backend connections.</p>
          </div>
        </div>
        <button 
          onClick={runTests}
          disabled={isRunning}
          className="flex items-center gap-2 bg-primary hover:bg-orangeDark text-white px-6 py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
        >
          {isRunning ? <Loader2 className="animate-spin" size={20} /> : <RefreshCw size={20} />}
          {isRunning ? 'Running Tests...' : 'Run All Tests'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((result, idx) => (
          <div key={idx} className={`p-5 rounded-2xl border-2 transition-all ${
            result.status === 'success' 
              ? 'bg-green-50 border-green-200' 
              : result.statusCode === 401 || result.statusCode === 403 
                ? 'bg-yellow-50 border-yellow-200' // Expected for roles
                : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-secondary">{result.name}</h3>
              {result.status === 'success' ? (
                <CheckCircle className="text-green-500" size={20} />
              ) : result.statusCode === 401 || result.statusCode === 403 ? (
                <CheckCircle className="text-yellow-500" size={20} />
              ) : (
                <XCircle className="text-red-500" size={20} />
              )}
            </div>
            
            <div className="space-y-1 text-sm font-medium">
              <div className="flex justify-between">
                <span className="text-textLight">Endpoint:</span>
                <span className="text-secondary">{result.url}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textLight">Status:</span>
                <span className={`${
                  result.status === 'success' ? 'text-green-700' : 
                  result.statusCode === 401 || result.statusCode === 403 ? 'text-yellow-700' : 'text-red-700'
                }`}>
                  {result.statusCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-textLight">Latency:</span>
                <span className="text-secondary">{result.time}ms</span>
              </div>
              
              {result.status === 'error' && (
                <div className="mt-3 pt-2 border-t border-red-200/50 text-xs text-red-600 line-clamp-2">
                  Error: {result.message}
                </div>
              )}
              {result.statusCode === 401 || result.statusCode === 403 ? (
                 <div className="mt-2 pt-2 border-t border-yellow-200/50 text-xs text-yellow-700">
                  Note: Access Denied is normal if you don't have the required role (e.g., Staff trying to hit Admin route).
                 </div>
              ) : null}
            </div>
          </div>
        ))}

        {isRunning && results.length < ENDPOINTS_TO_TEST.length && (
          <div className="p-5 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center text-textLight gap-3 h-[180px]">
            <Loader2 className="animate-spin text-primary" size={32} />
            <span className="font-medium text-sm">Testing {ENDPOINTS_TO_TEST[results.length].name}...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiDiagnostic;
