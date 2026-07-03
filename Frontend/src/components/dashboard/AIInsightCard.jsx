import React from 'react';
import { Brain, TrendingUp, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const AIInsightCard = ({ insights }) => {
  return (
    <div className="bg-gradient-to-br from-secondary to-[#1a3a4b] rounded-2xl p-6 shadow-lg text-white relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute -right-10 -top-10 opacity-10">
        <Brain size={150} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white bg-opacity-20 rounded-lg backdrop-blur-sm">
            <Brain size={24} className="text-accent" />
          </div>
          <h3 className="text-xl font-bold">AI Business Insights</h3>
        </div>

        <div className="space-y-4">
          {/* Revenue Forecast */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white bg-opacity-10 p-4 rounded-xl border border-white border-opacity-10 backdrop-blur-sm"
          >
            <div className="flex items-start gap-3">
              <TrendingUp size={20} className="text-green-400 mt-1 shrink-0" />
              <div>
                <p className="text-xs text-gray-300 uppercase tracking-wider font-semibold">Revenue Forecast</p>
                <p className="text-sm font-medium mt-1 leading-relaxed">{insights?.revenueForecast || "Analyzing current data streams..."}</p>
              </div>
            </div>
          </motion.div>

          {/* Inventory Alert */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white bg-opacity-10 p-4 rounded-xl border border-white border-opacity-10 backdrop-blur-sm"
          >
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-accent mt-1 shrink-0" />
              <div>
                <p className="text-xs text-gray-300 uppercase tracking-wider font-semibold">Inventory Action</p>
                <p className="text-sm font-medium mt-1 leading-relaxed">{insights?.inventoryAlert || "Stock levels are optimal."}</p>
              </div>
            </div>
          </motion.div>

          {/* Trending Products */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white bg-opacity-10 p-4 rounded-xl border border-white border-opacity-10 backdrop-blur-sm"
          >
            <p className="text-xs text-gray-300 uppercase tracking-wider font-semibold mb-2">Currently Trending</p>
            <div className="flex flex-wrap gap-2">
              {insights?.trendingProducts?.map((prod, idx) => (
                <span key={idx} className="bg-primary bg-opacity-80 text-white text-xs px-3 py-1 rounded-full font-medium">
                  {prod}
                </span>
              )) || <span className="text-sm text-gray-400">Gathering data...</span>}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AIInsightCard;
