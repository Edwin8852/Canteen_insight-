import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { productService } from '../../services/product.service';
import { categoryService } from '../../services/category.service';

const schema = z.object({
  productName: z.string().min(2, 'Product name is required'),
  categoryId: z.string().min(1, 'Category is required'),
  sellingPrice: z.number().min(1, 'Selling price must be > 0'),
  costPrice: z.number().min(1, 'Cost price must be > 0'),
  availableQuantity: z.number().min(0),
  minimumStock: z.number().min(0),
  unit: z.string().min(1, 'Unit is required'),
  status: z.enum(['Active', 'Inactive']).default('Active'),
});

const ProductForm = ({ product, onClose }) => {
  const queryClient = useQueryClient();
  const isEditing = !!product;
  const [imagePreview, setImagePreview] = React.useState(product?.image ? `http://localhost:5000/${product.image}` : null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll
  });

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      productName: product?.productName || '',
      categoryId: product?.categoryId || '',
      sellingPrice: product ? Number(product.sellingPrice) : 0,
      costPrice: product ? Number(product.costPrice) : 0,
      availableQuantity: product ? Number(product.availableQuantity) : 0,
      minimumStock: product ? Number(product.minimumStock) : 10,
      unit: product?.unit || 'Piece',
      status: product?.status || 'Active',
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => isEditing ? productService.update(product.id, data) : productService.create(data),
    onSuccess: () => {
      toast.success(`Product ${isEditing ? 'updated' : 'created'} successfully`);
      queryClient.invalidateQueries(['products']);
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Something went wrong');
    }
  });

  const onSubmit = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => formData.append(key, data[key]));
    
    const fileInput = document.getElementById('imageUploadProduct');
    if (fileInput && fileInput.files[0]) {
      formData.append('image', fileInput.files[0]);
    }

    mutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <h2 className="text-xl font-bold text-secondary mb-4">
          {isEditing ? 'Edit Product' : 'Add New Product'}
        </h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Product Name</label>
              <input 
                {...register('productName')}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
              {errors.productName && <p className="text-red-500 text-xs mt-1">{errors.productName.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Category</label>
              <select 
                {...register('categoryId')}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              >
                <option value="">Select Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.categoryName}</option>
                ))}
              </select>
              {errors.categoryId && <p className="text-red-500 text-xs mt-1">{errors.categoryId.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Selling Price (₹)</label>
              <input 
                type="number" step="0.01"
                {...register('sellingPrice', { valueAsNumber: true })}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
              {errors.sellingPrice && <p className="text-red-500 text-xs mt-1">{errors.sellingPrice.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Cost Price (₹)</label>
              <input 
                type="number" step="0.01"
                {...register('costPrice', { valueAsNumber: true })}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
              {errors.costPrice && <p className="text-red-500 text-xs mt-1">{errors.costPrice.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Stock Quantity</label>
              <input 
                type="number"
                {...register('availableQuantity', { valueAsNumber: true })}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Unit (e.g. Plate, Cup)</label>
              <input 
                {...register('unit')}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
              {errors.unit && <p className="text-red-500 text-xs mt-1">{errors.unit.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Minimum Stock Alert</label>
              <input 
                type="number"
                {...register('minimumStock', { valueAsNumber: true })}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary mb-1">Product Image</label>
              <input 
                type="file" 
                id="imageUploadProduct"
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setImagePreview(URL.createObjectURL(e.target.files[0]));
                  }
                }}
                className="w-full text-sm text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-surface file:text-primary hover:file:bg-beige transition-colors cursor-pointer"
              />
              {imagePreview && (
                <div className="mt-3 relative w-24 h-24 rounded-lg overflow-hidden border border-border">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      document.getElementById('imageUploadProduct').value = '';
                    }}
                    className="absolute top-1 right-1 bg-black bg-opacity-50 text-white rounded-full p-1 hover:bg-red-500 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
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
              {mutation.isPending ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
