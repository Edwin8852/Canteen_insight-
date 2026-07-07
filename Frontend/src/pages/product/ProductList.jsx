import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, Edit2, Trash2, Image as ImageIcon, Download, RefreshCw, 
  Search, Grid, CheckCircle, XCircle, Package, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productService } from '../../services/product.service';
import DataTable from '../../components/dashboard/DataTable';
import ProductForm from './ProductForm';
import StatCard from '../../components/dashboard/StatCard';
import DeleteConfirmationModal from '../../components/common/DeleteConfirmationModal';

const ProductList = () => {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  // Toolbar state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');

  // Queries
  const { data: products = [], isLoading: isLoadingProducts, refetch } = useQuery({
    queryKey: ['products'],
    queryFn: productService.getAll
  });

  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ['productStats'],
    queryFn: productService.getStats
  });

  // Mutations
  const deleteMutation = useMutation({
    mutationFn: productService.delete,
    onSuccess: () => {
      toast.success('Product deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['productStats'] });
    },
    onError: () => {
      toast.error('Failed to delete product.');
    }
  });

  const handleDelete = (product) => {
    setProductToDelete(product);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteMutation.mutate(productToDelete.id);
    }
  };

  // Filter and Sort Data
  const filteredAndSortedData = useMemo(() => {
    let result = [...products];

    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(prod => 
        prod.productName.toLowerCase().includes(lowerSearch) || 
        (prod.category?.categoryName && prod.category.categoryName.toLowerCase().includes(lowerSearch))
      );
    }

    if (statusFilter !== 'All') {
      result = result.filter(prod => prod.status === statusFilter);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'Newest': return new Date(b.createdAt) - new Date(a.createdAt);
        case 'Oldest': return new Date(a.createdAt) - new Date(b.createdAt);
        case 'Name': return a.productName.localeCompare(b.productName);
        case 'Price (High to Low)': return Number(b.sellingPrice) - Number(a.sellingPrice);
        case 'Price (Low to High)': return Number(a.sellingPrice) - Number(b.sellingPrice);
        case 'Stock (Low to High)': return Number(a.availableQuantity) - Number(b.availableQuantity);
        default: return 0;
      }
    });

    return result;
  }, [products, searchTerm, statusFilter, sortBy]);

  // Date Formatter
  const formatDate = (dateString) => {
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateString));
  };

  const columns = [
    { 
      header: 'Image', 
      render: (row) => (
        row.image ? (
          <img 
            src={`http://localhost:5000/${row.image.replace(/\\/g, '/')}`} 
            alt={row.productName} 
            onError={(e) => { e.target.src = '/images/default-food.png'; }}
            className="w-12 h-12 object-cover rounded-xl border border-border" 
          />
        ) : (
          <div className="w-12 h-12 bg-surface rounded-xl flex items-center justify-center text-textLight">
            <ImageIcon size={24} className="opacity-50" />
          </div>
        )
      )
    },
    { 
      header: 'Product Name', 
      render: (row) => <span className="font-bold text-secondary text-[15px]">{row.productName}</span> 
    },
    { 
      header: 'Category', 
      render: (row) => <span className="text-textLight font-medium">{row.category?.categoryName || 'N/A'}</span> 
    },
    { 
      header: 'Price', 
      render: (row) => <span className="font-semibold text-secondary">₹{Number(row.sellingPrice).toFixed(2)}</span> 
    },
    { 
      header: 'Stock', 
      render: (row) => {
        const isLow = Number(row.availableQuantity) <= Number(row.minimumStock);
        return (
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
            isLow ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {row.availableQuantity} {row.unit}
          </span>
        );
      }
    },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
          row.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
        }`}>
          {row.status}
        </span>
      )
    },
    { 
      header: 'Actions', 
      render: (row) => (
        <div className="flex gap-2 relative group/menu">
           <button 
            onClick={() => { setEditingProduct(row); setIsFormOpen(true); }}
            className="p-2 text-primary hover:bg-orange-50 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit2 size={18} />
          </button>
          <button 
            onClick={() => handleDelete(row)}
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      )
    }
  ];

  if (isLoadingProducts || isLoadingStats) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-200 rounded-2xl"></div>)}
          </div>
          <div className="h-12 bg-gray-200 rounded-xl"></div>
          <div className="h-96 bg-gray-200 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Product Management</h1>
          <p className="text-textLight">Manage your inventory items, pricing, and stock alerts.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => refetch()}
            className="p-2 text-gray-500 hover:text-secondary hover:bg-gray-100 rounded-lg transition-colors"
            title="Refresh"
          >
            <RefreshCw size={20} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-border rounded-lg text-secondary font-medium hover:bg-gray-50 transition-colors shadow-sm">
            <Download size={18} />
            Export
          </button>
          <button 
            onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}
            className="flex items-center gap-2 bg-primary hover:bg-orangeDark text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm shadow-primary/20"
          >
            <Plus size={20} />
            Add Product
          </button>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Package} title="Total Products" value={stats?.totalProducts || 0} colorClass="bg-blue-100 text-blue-600" />
        <StatCard icon={CheckCircle} title="Active Products" value={stats?.activeProducts || 0} colorClass="bg-green-100 text-green-600" />
        <StatCard icon={XCircle} title="Inactive Products" value={stats?.inactiveProducts || 0} colorClass="bg-gray-100 text-gray-600" />
        <StatCard icon={AlertTriangle} title="Low Stock Alerts" value={stats?.lowStockProducts || 0} colorClass="bg-red-100 text-red-600" />
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-border flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text"
            placeholder="Search Products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface border-none rounded-xl focus:ring-2 focus:ring-primary outline-none text-secondary"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-2 min-w-max">
            <span className="text-sm font-medium text-textLight">Status</span>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface border-none rounded-lg px-3 py-1.5 text-sm font-medium text-secondary focus:ring-2 focus:ring-primary outline-none cursor-pointer"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="flex items-center gap-2 min-w-max">
            <span className="text-sm font-medium text-textLight">Sort By</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-surface border-none rounded-lg px-3 py-1.5 text-sm font-medium text-secondary focus:ring-2 focus:ring-primary outline-none cursor-pointer"
            >
              <option value="Newest">Newest</option>
              <option value="Oldest">Oldest</option>
              <option value="Name">Name</option>
              <option value="Price (High to Low)">Price (High to Low)</option>
              <option value="Price (Low to High)">Price (Low to High)</option>
              <option value="Stock (Low to High)">Stock (Low to High)</option>
            </select>
          </div>
          <button 
            onClick={() => { setSearchTerm(''); setStatusFilter('All'); setSortBy('Newest'); }}
            className="text-sm font-medium text-primary hover:underline whitespace-nowrap px-2"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Table */}
      {filteredAndSortedData.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-border p-12 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mb-4">
            <Package className="w-12 h-12 text-primary opacity-50" />
          </div>
          <h3 className="text-xl font-bold text-secondary mb-2">No Products Found</h3>
          <p className="text-textLight mb-6">Create your first product to manage inventory and pricing.</p>
          <button 
            onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}
            className="bg-primary hover:bg-orangeDark text-white px-6 py-2 rounded-xl font-medium transition-colors shadow-sm"
          >
            Create Product
          </button>
        </div>
      ) : (
        <>
          <DataTable 
            columns={columns} 
            data={filteredAndSortedData}
          />
          <div className="flex justify-between items-center text-sm text-textLight px-2">
            <span>Showing 1-{filteredAndSortedData.length} of {filteredAndSortedData.length} entries</span>
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select className="bg-white border border-border rounded px-2 py-1 outline-none focus:border-primary cursor-pointer">
                <option>10</option>
                <option>25</option>
                <option>50</option>
                <option>100</option>
              </select>
            </div>
          </div>
        </>
      )}

      {/* Modals */}
      {isFormOpen && (
        <ProductForm 
          product={editingProduct} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}
      
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Product?"
        itemName={productToDelete?.productName}
        message="This will remove the product from the menu. Are you completely sure you want to delete this product?"
      />
    </div>
  );
};

export default ProductList;
