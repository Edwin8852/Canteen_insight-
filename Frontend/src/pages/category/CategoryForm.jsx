import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { categoryService } from '../../services/category.service';

const schema = z.object({
  categoryName: z.string().min(2, 'Category name must be at least 2 characters'),
  description: z.string().optional(),
  status: z.enum(['Active', 'Inactive']).default('Active'),
});

const CategoryForm = ({ category, onClose }) => {
  const queryClient = useQueryClient();
  const isEditing = !!category;

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      categoryName: category?.categoryName || '',
      description: category?.description || '',
      status: category?.status || 'Active',
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => isEditing ? categoryService.update(category.id, data) : categoryService.create(data),
    onSuccess: () => {
      toast.success(`Category ${isEditing ? 'updated' : 'created'} successfully`);
      queryClient.invalidateQueries(['categories']);
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Something went wrong');
    }
  });

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('categoryName', data.categoryName);
    if (data.description) formData.append('description', data.description);
    formData.append('status', data.status);
    
    // Get file from raw DOM event if needed, but here we just grab it by id
    const fileInput = document.getElementById('imageUpload');
    if (fileInput && fileInput.files[0]) {
      formData.append('image', fileInput.files[0]);
    }

    mutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">
        <h2 className="text-xl font-bold text-secondary mb-4">
          {isEditing ? 'Edit Category' : 'Add New Category'}
        </h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary mb-1">Category Name</label>
            <input 
              {...register('categoryName')}
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              placeholder="e.g. Beverages"
            />
            {errors.categoryName && <p className="text-red-500 text-xs mt-1">{errors.categoryName.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary mb-1">Description</label>
            <textarea 
              {...register('description')}
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              placeholder="Description (optional)"
              rows="3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary mb-1">Image</label>
            <input 
              type="file" 
              id="imageUpload"
              accept="image/*"
              className="w-full text-sm text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-surface file:text-primary hover:file:bg-beige transition-colors cursor-pointer"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-border rounded-lg text-secondary hover:bg-surface transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={mutation.isPending}
              className="px-4 py-2 bg-primary hover:bg-orangeDark text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryForm;
