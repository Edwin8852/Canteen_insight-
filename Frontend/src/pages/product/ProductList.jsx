import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../../services/product.service';
import DataTable from '../../components/dashboard/DataTable';
import ProductForm from './ProductForm';

const ProductList = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: productService.getAll
  });

  const deleteMutation = useMutation({
    mutationFn: productService.delete,
    onSuccess: () => {
      toast.success('Product deleted successfully');
      queryClient.invalidateQueries(['products']);
    },
    onError: () => {
      toast.error('Failed to delete product.');
    }
  });

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate(id);
    }
  };

  const columns = [
    { 
      header: 'Image', 
      render: (row) => (
        <img 
          src={row.image ? `http://localhost:5000/${row.image.replace(/\\/g, '/')}` : '/images/default-food.png'} 
          alt={row.productName} 
          onError={(e) => { e.target.src = '/images/default-food.png'; }}
          className="w-12 h-12 object-cover rounded-lg border border-border bg-surface" 
        />
      )
    },
    { header: 'Product Name', accessor: 'productName' },
    { header: 'Category', render: (row) => row.Category?.categoryName || 'N/A' },
    { header: 'Price', render: (row) => `₹${Number(row.sellingPrice).toFixed(2)}` },
    { header: 'Stock', render: (row) => `${row.availableQuantity} ${row.unit}` },
    { 
      header: 'Actions', 
      render: (row) => (
        <div className="flex gap-3">
          <button 
            onClick={() => { setEditingProduct(row); setIsModalOpen(true); }}
            className="text-primary hover:text-orangeDark transition-colors"
          >
            <Edit2 size={18} />
          </button>
          <button 
            onClick={() => handleDelete(row.id)}
            className="text-red-500 hover:text-red-700 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </div>
      )
    }
  ];

  if (isLoading) return <div className="flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Product Management</h1>
          <p className="text-textLight">Manage your inventory items and prices.</p>
        </div>
        <button 
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-primary hover:bg-orangeDark text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
        >
          <Plus size={20} />
          Add Product
        </button>
      </div>

      <DataTable 
        columns={columns} 
        data={products} 
        emptyMessage="No products found."
      />

      {isModalOpen && (
        <ProductForm 
          product={editingProduct} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}
    </div>
  );
};

export default ProductList;
