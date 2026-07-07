import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import DataTable from '../../components/dashboard/DataTable';
import { dashboardService } from '../../services/dashboard.service';
import { Eye } from 'lucide-react';
import OrderDetailsModal from '../../components/modals/OrderDetailsModal';

const OrderList = () => {
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['allOrders'],
    queryFn: dashboardService.getRecentOrders // Reusing dashboard service for mock
  });

  const columns = [
    { header: 'Order ID', accessor: 'orderNumber' },
    { header: 'Date & Time', render: (row) => new Date(row.createdAt).toLocaleString() },
    { header: 'Total Amount', render: (row) => <span className="font-bold text-green-600">₹{parseFloat(row.netAmount).toFixed(2)}</span> },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
          row.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
        }`}>
          {row.status}
        </span>
      )
    },
    { 
      header: 'Actions', 
      render: (row) => (
        <button 
          onClick={() => setSelectedOrderId(row.id)}
          className="text-primary hover:text-orangeDark transition-colors"
        >
          <Eye size={18} />
        </button>
      )
    }
  ];

  if (isLoading) return <div className="flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary">Order Management</h1>
        <p className="text-textLight">View and manage all customer transactions.</p>
      </div>

      <DataTable 
        columns={columns} 
        data={orders} 
        emptyMessage="No orders found."
      />

      {selectedOrderId && (
        <OrderDetailsModal 
          orderId={selectedOrderId} 
          onClose={() => setSelectedOrderId(null)} 
        />
      )}
    </div>
  );
};

export default OrderList;
