import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryService } from '../../services/category.service';
import DataTable from '../../components/dashboard/DataTable';
import CategoryForm from './CategoryForm';

const CategoryList = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll
  });

  const deleteMutation = useMutation({
    mutationFn: categoryService.delete,
    onSuccess: () => {
      toast.success('Category deleted successfully');
      queryClient.invalidateQueries(['categories']);
    },
    onError: () => {
      toast.error('Failed to delete category. It might be in use.');
    }
  });

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      deleteMutation.mutate(id);
    }
  };

  const columns = [
    { 
      header: 'Image', 
      render: (row) => (
        row.image ? (
          <img src={`http://localhost:5000/${row.image}`} alt={row.categoryName} className="w-12 h-12 object-cover rounded-lg border border-border" />
        ) : (
          <div className="w-12 h-12 bg-surface rounded-lg flex items-center justify-center text-textLight">
            <ImageIcon size={20} />
          </div>
        )
      )
    },
    { header: 'Category Name', accessor: 'categoryName' },
    { header: 'Description', accessor: 'description' },
    { 
      header: 'Actions', 
      render: (row) => (
        <div className="flex gap-3">
          <button 
            onClick={() => { setEditingCategory(row); setIsModalOpen(true); }}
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

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Category Management</h1>
          <p className="text-textLight">Organize your products into categories.</p>
        </div>
        <button 
          onClick={() => { setEditingCategory(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-primary hover:bg-orangeDark text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
        >
          <Plus size={20} />
          Add Category
        </button>
      </div>

      <DataTable 
        columns={columns} 
        data={categories} 
        emptyMessage="No categories found. Click 'Add Category' to create one."
      />

      {isModalOpen && (
        <CategoryForm 
          category={editingCategory} 
          onClose={() => setIsModalOpen(false)} 
        />
      )}
    </div>
  );
};

export default CategoryList;
