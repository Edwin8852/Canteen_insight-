import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { UploadCloud, X } from 'lucide-react';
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
  
  const [imagePreview, setImagePreview] = useState(product?.image ? `http://localhost:5000/${product.image.replace(/\\/g, '/')}` : null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll
  });

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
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
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['productStats'] });
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Something went wrong');
    }
  });

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      toast.error('Please select a valid image file (jpg, png, jpeg, webp)');
    }
  };

  // Helper to remove leading zeros from inputs
  const handleNumberInput = (e, fieldName) => {
    let val = e.target.value.replace(/^0+(?=\d)/, ''); // Strips leading zeros
    e.target.value = val;
    setValue(fieldName, val ? Number(val) : 0, { shouldValidate: true });
  };

  const onSubmit = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => formData.append(key, data[key]));
    
    if (selectedFile) {
      formData.append('image', selectedFile);
    }

    mutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/50 backdrop-blur-sm transition-opacity">
      <div 
        className="bg-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface/50">
          <h2 className="text-xl font-bold text-secondary">
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-textLight hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="overflow-y-auto p-6 custom-scrollbar">
          <form id="productForm" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Image Upload Area */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-secondary mb-2">Product Image</label>
                <div 
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                    isDragging ? 'border-primary bg-orange-50' : 'border-gray-300 hover:border-primary hover:bg-surface'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileInput}
                    accept="image/jpeg, image/png, image/jpg, image/webp"
                    className="hidden" 
                  />
                  
                  {imagePreview ? (
                    <div className="relative inline-block">
                      <img src={imagePreview} alt="Preview" className="h-40 w-40 object-cover rounded-xl shadow-sm border border-border" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setImagePreview(null);
                          setSelectedFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="absolute -top-3 -right-3 bg-white text-red-500 rounded-full p-1 shadow-md hover:bg-red-50 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                        <UploadCloud className="text-primary w-8 h-8" />
                      </div>
                      <p className="text-secondary font-medium mb-1">Click to browse or drag and drop</p>
                      <p className="text-textLight text-sm">Supported formats: JPG, PNG, WEBP</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Fields */}
              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Product Name <span className="text-red-500">*</span></label>
                <input 
                  {...register('productName')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium"
                  placeholder="e.g. Masala Dosa"
                />
                {errors.productName && <p className="text-red-500 text-xs mt-1 font-medium">{errors.productName.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Category <span className="text-red-500">*</span></label>
                <select 
                  {...register('categoryId')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium cursor-pointer"
                >
                  <option value="">Select Category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.categoryName}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-red-500 text-xs mt-1 font-medium">{errors.categoryId.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Selling Price (₹) <span className="text-red-500">*</span></label>
                <input 
                  type="number" step="0.01"
                  {...register('sellingPrice', { valueAsNumber: true })}
                  onInput={(e) => handleNumberInput(e, 'sellingPrice')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium"
                />
                {errors.sellingPrice && <p className="text-red-500 text-xs mt-1 font-medium">{errors.sellingPrice.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Cost Price (₹) <span className="text-red-500">*</span></label>
                <input 
                  type="number" step="0.01"
                  {...register('costPrice', { valueAsNumber: true })}
                  onInput={(e) => handleNumberInput(e, 'costPrice')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium"
                />
                {errors.costPrice && <p className="text-red-500 text-xs mt-1 font-medium">{errors.costPrice.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Stock Quantity <span className="text-red-500">*</span></label>
                <input 
                  type="number"
                  {...register('availableQuantity', { valueAsNumber: true })}
                  onInput={(e) => handleNumberInput(e, 'availableQuantity')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium"
                />
                {errors.availableQuantity && <p className="text-red-500 text-xs mt-1 font-medium">{errors.availableQuantity.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Unit <span className="text-red-500">*</span></label>
                <input 
                  {...register('unit')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium"
                  placeholder="e.g. Plate, Cup, Piece"
                />
                {errors.unit && <p className="text-red-500 text-xs mt-1 font-medium">{errors.unit.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Minimum Stock Alert <span className="text-red-500">*</span></label>
                <input 
                  type="number"
                  {...register('minimumStock', { valueAsNumber: true })}
                  onInput={(e) => handleNumberInput(e, 'minimumStock')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium"
                />
                {errors.minimumStock && <p className="text-red-500 text-xs mt-1 font-medium">{errors.minimumStock.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">Status</label>
                <div className="flex gap-4 mt-3">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" value="Active" {...register('status')} className="text-primary focus:ring-primary" />
                    <span className="text-secondary font-medium group-hover:text-primary transition-colors">Active</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" value="Inactive" {...register('status')} className="text-primary focus:ring-primary" />
                    <span className="text-secondary font-medium group-hover:text-primary transition-colors">Inactive</span>
                  </label>
                </div>
              </div>

            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-border flex justify-end gap-3 bg-surface/30">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-white border border-border text-secondary font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
          >
            Cancel
          </button>
          <button 
            type="submit"
            form="productForm"
            disabled={mutation.isPending}
            className="px-6 py-2.5 bg-primary hover:bg-orangeDark text-white font-bold rounded-xl transition-all shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {mutation.isPending ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
            ) : 'Save Product'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProductForm;
