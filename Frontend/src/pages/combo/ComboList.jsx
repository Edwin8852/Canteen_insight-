import React from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../../components/dashboard/DataTable';

const ComboList = () => {
  // Mock data for combos
  const comboData = [
    { id: 1, name: 'Breakfast Special', price: 120, items: 'Coffee + Dosa', status: 'Active' },
    { id: 2, name: 'Lunch Combo', price: 250, items: 'Meals + Sweet', status: 'Active' },
  ];

  const columns = [
    { 
      header: 'Image', 
      render: (row) => (
        <img 
          src={row.image ? `http://localhost:5000/${row.image.replace(/\\/g, '/')}` : '/images/default-food.png'} 
          alt={row.name} 
          onError={(e) => { e.target.src = '/images/default-food.png'; }}
          className="w-12 h-12 object-cover rounded-lg border border-border bg-surface" 
        />
      )
    },
    { header: 'Combo Name', accessor: 'name' },
    { header: 'Included Items', accessor: 'items' },
    { header: 'Offer Price', render: (row) => <span className="text-green-600 font-bold">₹{row.price}</span> },
    { 
      header: 'Status', 
      render: (row) => (
        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
          {row.status}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Combo Offers</h1>
          <p className="text-textLight">Manage multi-product meal deals.</p>
        </div>
        <button className="flex items-center gap-2 bg-primary hover:bg-orangeDark text-white px-4 py-2 rounded-lg font-medium transition-colors">
          <Plus size={20} />
          Create Combo
        </button>
      </div>

      <DataTable columns={columns} data={comboData} emptyMessage="No combo offers available." />
    </div>
  );
};

export default ComboList;
