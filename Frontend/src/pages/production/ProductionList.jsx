import React from 'react';
import DataTable from '../../components/dashboard/DataTable';

const ProductionList = () => {
  // Mocking production data as backend API might not be fully fleshed out for this specific granular view
  const productionData = [
    { batch: 'BCH-101', item: 'Filter Coffee', prepared: 100, sold: 85, remaining: 15, waste: 0, status: 'Active' },
    { batch: 'BCH-102', item: 'Masala Dosa', prepared: 50, sold: 48, remaining: 0, waste: 2, status: 'Completed' },
    { batch: 'BCH-103', item: 'Veg Sandwich', prepared: 30, sold: 10, remaining: 20, waste: 0, status: 'Active' },
  ];

  const columns = [
    { header: 'Batch ID', accessor: 'batch' },
    { header: 'Item', accessor: 'item' },
    { header: 'Prepared Qty', render: (row) => <span className="text-blue-600 font-bold">{row.prepared}</span> },
    { header: 'Sold Qty', render: (row) => <span className="text-green-600 font-bold">{row.sold}</span> },
    { header: 'Remaining', render: (row) => <span className="text-accent font-bold">{row.remaining}</span> },
    { header: 'Waste', render: (row) => <span className="text-red-500 font-bold">{row.waste}</span> },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.status === 'Active' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'}`}>
          {row.status}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">Kitchen Production</h1>
        <p className="text-textLight">Track food preparation, sales, and waste.</p>
      </div>

      <DataTable 
        columns={columns} 
        data={productionData} 
        emptyMessage="No active production batches."
      />
    </div>
  );
};

export default ProductionList;
