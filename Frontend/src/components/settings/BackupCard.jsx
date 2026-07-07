import React, { useState } from 'react';
import { HardDrive, Download, Database, Server, Clock, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

const BackupCard = () => {
  const [isBackingUp, setIsBackingUp] = useState(false);

  const handleBackup = () => {
    setIsBackingUp(true);
    // Simulate backup process
    setTimeout(() => {
      setIsBackingUp(false);
      toast.success('Database backup created successfully');
    }, 2000);
  };

  const handleRestore = () => {
    toast.error('Restore functionality is restricted in this environment');
  };

  return (
    <div className="space-y-6">
      {/* System Information - Fits well with Backup */}
      <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center gap-3">
          <Server className="text-primary" size={24} />
          <h2 className="text-xl font-bold text-secondary">System Information</h2>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-4 bg-surface rounded-2xl">
            <p className="text-xs font-semibold text-textLight uppercase tracking-wider mb-1">App Version</p>
            <p className="text-lg font-bold text-secondary">v1.0.0-beta</p>
          </div>
          <div className="p-4 bg-surface rounded-2xl">
            <p className="text-xs font-semibold text-textLight uppercase tracking-wider mb-1">Environment</p>
            <p className="text-lg font-bold text-secondary">Development</p>
          </div>
          <div className="p-4 bg-surface rounded-2xl">
            <p className="text-xs font-semibold text-textLight uppercase tracking-wider mb-1">Database</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold text-secondary">PostgreSQL</p>
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
            </div>
          </div>
          <div className="p-4 bg-surface rounded-2xl">
            <p className="text-xs font-semibold text-textLight uppercase tracking-wider mb-1">Server</p>
            <p className="text-lg font-bold text-secondary">Node.js Express</p>
          </div>
          <div className="p-4 bg-surface rounded-2xl">
            <p className="text-xs font-semibold text-textLight uppercase tracking-wider mb-1">Server Time</p>
            <p className="text-lg font-bold text-secondary">{new Date().toLocaleTimeString()}</p>
          </div>
          <div className="p-4 bg-surface rounded-2xl">
            <p className="text-xs font-semibold text-textLight uppercase tracking-wider mb-1">API Status</p>
            <div className="flex items-center gap-1.5 text-green-600 font-bold bg-green-50 w-fit px-3 py-1 rounded-full text-sm">
              <Activity size={14} /> Healthy
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
        <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HardDrive className="text-primary" size={24} />
            <h2 className="text-xl font-bold text-secondary">Backup & Restore</h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
            <Database size={14} /> Connected
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-3 mb-6 p-4 bg-blue-50 text-blue-800 rounded-xl border border-blue-100">
            <Clock className="shrink-0" size={20} />
            <p className="text-sm font-medium">Last successful automated backup was performed today at 02:00 AM.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={handleBackup}
              disabled={isBackingUp}
              className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 hover:border-primary bg-surface hover:bg-orange-50/50 rounded-2xl transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isBackingUp ? (
                <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-3"></div>
              ) : (
                <Database size={32} className="text-gray-400 group-hover:text-primary mb-3 transition-colors" />
              )}
              <span className="font-bold text-secondary">Create Backup</span>
              <span className="text-xs text-textLight mt-1 text-center">Generate a new manual backup snapshot</span>
            </button>

            <button 
              onClick={() => toast.success('Downloading backup...')}
              className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 hover:border-primary bg-surface hover:bg-orange-50/50 rounded-2xl transition-all group"
            >
              <Download size={32} className="text-gray-400 group-hover:text-primary mb-3 transition-colors" />
              <span className="font-bold text-secondary">Download Backup</span>
              <span className="text-xs text-textLight mt-1 text-center">Download the latest backup file (.sql)</span>
            </button>

            <button 
              onClick={handleRestore}
              className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 hover:border-red-400 bg-surface hover:bg-red-50 rounded-2xl transition-all group"
            >
              <HardDrive size={32} className="text-gray-400 group-hover:text-red-500 mb-3 transition-colors" />
              <span className="font-bold text-secondary">Restore Backup</span>
              <span className="text-xs text-textLight mt-1 text-center">Upload and restore from a backup file</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupCard;
