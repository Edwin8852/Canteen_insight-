import React from 'react';
import { Plus, Search, Filter, RefreshCw, Upload, Download } from 'lucide-react';
import { motion } from 'framer-motion';

const ComboHeader = ({ stats, onAdd, onRefresh, searchTerm, setSearchTerm }) => {
  return (
    <div className="space-y-6 mb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight">Combo Management</h1>
          <p className="text-textLight mt-1">Create and manage meal combos for your canteen.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onRefresh} className="p-2.5 rounded-lg bg-surface text-textLight hover:text-primary transition-colors border border-border/50 shadow-sm" title="Refresh">
            <RefreshCw size={20} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface text-secondary border border-border/50 shadow-sm hover:bg-gray-50 transition-colors font-medium">
            <Upload size={18} />
            <span className="hidden sm:inline">Import</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface text-secondary border border-border/50 shadow-sm hover:bg-gray-50 transition-colors font-medium">
            <Download size={18} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button onClick={onAdd} className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg hover:bg-primary/90 shadow-md shadow-primary/20 transition-all font-semibold hover:-translate-y-0.5">
            <Plus size={20} />
            Add Combo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-4 rounded-2xl ${stat.bgColor} border ${stat.borderColor} shadow-sm group hover:shadow-md transition-shadow relative overflow-hidden`}
          >
            <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full ${stat.color} opacity-10 group-hover:scale-150 transition-transform duration-500`} />
            <div className={`text-sm font-medium ${stat.color} mb-1 flex items-center gap-1.5`}>
              <stat.icon size={16} />
              {stat.label}
            </div>
            <div className="text-2xl font-bold text-secondary">
              {stat.value}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-white p-2 rounded-xl shadow-sm border border-border/60">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search combos by name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-white transition-colors outline-none"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-secondary font-medium transition-colors">
            <Filter size={18} />
            Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComboHeader;
