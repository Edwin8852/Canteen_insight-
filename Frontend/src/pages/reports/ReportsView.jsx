import React from 'react';
import { Download, FileText } from 'lucide-react';

const ReportsView = () => {
  const reports = [
    { id: 1, name: 'Daily Sales Report', desc: 'Summary of all transactions today.', type: 'CSV' },
    { id: 2, name: 'Monthly Inventory Report', desc: 'Stock in/out tracking.', type: 'Excel' },
    { id: 3, name: 'Tax Compliance Report', desc: 'GST/Tax collected over the quarter.', type: 'PDF' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">Enterprise Reports</h1>
        <p className="text-textLight">Export business data for accounting.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map(r => (
          <div key={r.id} className="bg-white p-6 rounded-2xl shadow-sm border border-border flex flex-col justify-between">
            <div>
              <div className="bg-surface w-12 h-12 rounded-xl flex items-center justify-center text-primary mb-4">
                <FileText size={24} />
              </div>
              <h3 className="text-lg font-bold text-secondary">{r.name}</h3>
              <p className="text-sm text-textLight mt-2">{r.desc}</p>
            </div>
            <button className="mt-6 flex items-center justify-center gap-2 w-full bg-secondary text-white py-2 rounded-lg hover:bg-gray-800 transition-colors font-medium">
              <Download size={18} />
              Export {r.type}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsView;
