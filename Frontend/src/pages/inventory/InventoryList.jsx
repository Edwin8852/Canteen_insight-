import React from 'react';
import { useQuery } from '@tanstack/react-query';
import DataTable from '../../components/dashboard/DataTable';
import { productService } from '../../services/product.service';
import { AlertTriangle, CheckCircle } from 'lucide-react';

const InventoryList = () => {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: productService.getAll
  });

  const columns = [
    { header: 'Item Name', accessor: 'productName' },
    { 
      header: 'Current Stock', 
      render: (row) => (
        <span className="font-semibold text-secondary">
          {row.availableQuantity} {row.unit}
        </span>
      )
    },
    { header: 'Minimum Alert', render: (row) => `${row.minimumStock} ${row.unit}` },
    { 
      header: 'Status', 
      render: (row) => {
        const isLow = row.availableQuantity <= row.minimumStock;
        return (
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold w-max ${isLow ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
            {isLow ? <AlertTriangle size={14} /> : <CheckCircle size={14} />}
            {isLow ? 'Low Stock' : 'Optimal'}
          </span>
        );
      }
    }
  ];

  if (isLoading) return <div className="flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">Inventory Tracking</h1>
        <p className="text-textLight">Monitor your stock levels in real-time.</p>
      </div>

      <DataTable 
        columns={columns} 
        data={products} 
        emptyMessage="No inventory items found."
      />
    </div>
  );
};

export default InventoryList;
