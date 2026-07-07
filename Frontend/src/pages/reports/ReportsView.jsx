import React, { useState } from 'react';
import { Download, Loader2, Sparkles, TrendingUp, Package, FileWarning } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ReportsView = () => {
  const [downloadingId, setDownloadingId] = useState(null);

  const reports = [
    { 
      id: 'sales', 
      name: 'Daily Sales Report', 
      desc: 'Summary of all transactions today.', 
      type: 'CSV',
      icon: TrendingUp,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      endpoint: '/reports/sales',
      filename: 'sales_report.csv'
    },
    { 
      id: 'inventory', 
      name: 'Monthly Inventory Report', 
      desc: 'Stock in/out tracking.', 
      type: 'Excel',
      icon: Package,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      endpoint: '/reports/inventory',
      filename: 'inventory_report.csv'
    },
    { 
      id: 'tax', 
      name: 'Tax Compliance Report', 
      desc: 'GST/Tax collected over the quarter.', 
      type: 'PDF',
      icon: FileWarning,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      endpoint: null,
      filename: 'tax_report.pdf'
    },
  ];

  const handleExport = async (report) => {
    if (!report.endpoint) {
      toast.error(`${report.name} is currently under development.`, {
        icon: '🚧',
      });
      return;
    }

    try {
      setDownloadingId(report.id);
      
      const response = await api.get(report.endpoint, {
        responseType: 'blob', // Important for downloading files
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', report.filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success(`${report.name} downloaded successfully!`);
    } catch (error) {
      console.error('Download error:', error);
      toast.error(`Failed to download ${report.name}`);
    } finally {
      setDownloadingId(null);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-primary/10 via-background to-background p-6 rounded-3xl border border-border/50 shadow-sm"
      >
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight flex items-center gap-3">
            <Sparkles className="text-primary animate-pulse" size={28} />
            Enterprise Reports
          </h1>
          <p className="text-textLight mt-2 text-lg">Export and analyze your business data with ease.</p>
        </div>
      </motion.div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {reports.map((report) => (
          <motion.div 
            key={report.id} 
            variants={item}
            className="group relative bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl border border-border/60 hover:border-primary/30 flex flex-col justify-between transition-all duration-300 overflow-hidden"
          >
            {/* Background decoration */}
            <div className={`absolute top-0 right-0 w-32 h-32 ${report.bgColor} rounded-bl-full -mr-8 -mt-8 opacity-50 group-hover:scale-110 transition-transform duration-500`} />
            
            <div className="relative z-10">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm ${report.bgColor} ${report.color} group-hover:scale-110 transition-transform duration-300`}>
                <report.icon size={28} strokeWidth={2} />
              </div>
              <h3 className="text-xl font-bold text-secondary mb-2 group-hover:text-primary transition-colors">{report.name}</h3>
              <p className="text-textLight leading-relaxed">{report.desc}</p>
            </div>
            
            <button 
              onClick={() => handleExport(report)}
              disabled={downloadingId === report.id}
              className="relative z-10 mt-8 flex items-center justify-center gap-2 w-full bg-secondary text-white py-3.5 rounded-xl hover:bg-primary hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 font-semibold disabled:opacity-70 disabled:cursor-not-allowed group/btn overflow-hidden"
            >
              {downloadingId === report.id ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download size={20} className="group-hover/btn:-translate-y-1 group-hover/btn:scale-110 transition-transform duration-300" />
                  Export {report.type}
                </>
              )}
            </button>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default ReportsView;
