import React, { useState } from 'react';
import { AlertTriangle, Trash2, RefreshCcw, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

const DangerZoneCard = () => {
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(null);

  const actions = {
    resetDemo: {
      title: 'Reset Demo Data',
      desc: 'Removes all transactions, orders, and payments. Keeps products and settings.',
      btn: 'Reset Data'
    },
    clearCache: {
      title: 'Clear System Cache',
      desc: 'Clears all cached images, reports, and temporary files to free up space.',
      btn: 'Clear Cache'
    },
    clearLogs: {
      title: 'Delete System Logs',
      desc: 'Permanently deletes all system activity logs older than 30 days.',
      btn: 'Delete Logs'
    },
    factoryReset: {
      title: 'Factory Reset',
      desc: 'Completely wipes the database. This action cannot be undone!',
      btn: 'Factory Reset',
      critical: true
    }
  };

  const confirmAction = (key) => {
    setModalAction(key);
    setShowModal(true);
  };

  const handleExecuteAction = () => {
    setShowModal(false);
    toast.error(`${actions[modalAction].title} is restricted in this environment.`);
    setModalAction(null);
  };

  return (
    <>
      <div className="bg-white rounded-3xl shadow-sm border border-red-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-red-100 bg-red-50 flex items-center gap-3">
          <AlertTriangle className="text-red-500" size={24} />
          <h2 className="text-xl font-bold text-red-700">Danger Zone</h2>
        </div>

        <div className="p-6 divide-y divide-red-100">
          
          <div className="py-5 first:pt-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-secondary">{actions.resetDemo.title}</h3>
              <p className="text-sm text-textLight">{actions.resetDemo.desc}</p>
            </div>
            <button 
              onClick={() => confirmAction('resetDemo')}
              className="shrink-0 px-4 py-2 border-2 border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-xl transition-colors"
            >
              {actions.resetDemo.btn}
            </button>
          </div>

          <div className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-secondary">{actions.clearCache.title}</h3>
              <p className="text-sm text-textLight">{actions.clearCache.desc}</p>
            </div>
            <button 
              onClick={() => confirmAction('clearCache')}
              className="shrink-0 px-4 py-2 border-2 border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-xl transition-colors flex items-center gap-2"
            >
              <RefreshCcw size={16} />
              {actions.clearCache.btn}
            </button>
          </div>

          <div className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-secondary">{actions.clearLogs.title}</h3>
              <p className="text-sm text-textLight">{actions.clearLogs.desc}</p>
            </div>
            <button 
              onClick={() => confirmAction('clearLogs')}
              className="shrink-0 px-4 py-2 border-2 border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-xl transition-colors flex items-center gap-2"
            >
              <Trash2 size={16} />
              {actions.clearLogs.btn}
            </button>
          </div>

          <div className="py-5 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-red-600">{actions.factoryReset.title}</h3>
              <p className="text-sm text-textLight">{actions.factoryReset.desc}</p>
            </div>
            <button 
              onClick={() => confirmAction('factoryReset')}
              className="shrink-0 px-4 py-2 bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-200 font-bold rounded-xl transition-colors"
            >
              {actions.factoryReset.btn}
            </button>
          </div>

        </div>
      </div>

      {/* Confirmation Modal */}
      {showModal && modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
            <h2 className="text-xl font-bold text-secondary mb-2">Are you absolutely sure?</h2>
            <p className="text-textLight text-sm mb-6">
              You are about to execute: <span className="font-bold text-secondary">{actions[modalAction].title}</span>. 
              {actions[modalAction].critical && (
                <span className="block mt-2 text-red-500 font-semibold">This action is destructive and cannot be reversed!</span>
              )}
            </p>
            
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => {
                  setShowModal(false);
                  setModalAction(null);
                }}
                className="px-5 py-2.5 bg-surface text-secondary hover:bg-gray-100 font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleExecuteAction}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-200 font-bold rounded-xl transition-colors flex items-center gap-2"
              >
                Yes, {actions[modalAction].btn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DangerZoneCard;
