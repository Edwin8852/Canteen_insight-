import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import { categoryService } from '../../services/category.service';

const schema = z.object({
  categoryName: z.string().min(2, 'Category name must be at least 2 characters'),
  description: z.string().optional(),
  status: z.enum(['Active', 'Inactive']).default('Active'),
});

const CategoryForm = ({ category, onClose }) => {
  const queryClient = useQueryClient();
  const isEditing = !!category;
  
  const [imagePreview, setImagePreview] = useState(category?.image ? `http://localhost:5000/${category.image}` : null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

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
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['categoryStats'] });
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

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('categoryName', data.categoryName);
    if (data.description) formData.append('description', data.description);
    formData.append('status', data.status);
    
    if (selectedFile) {
      formData.append('image', selectedFile);
    }

    mutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/50 backdrop-blur-sm transition-opacity">
      <div 
        className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface/50">
          <h2 className="text-xl font-bold text-secondary">
            {isEditing ? 'Edit Category' : 'Add New Category'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-textLight hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="overflow-y-auto p-6 custom-scrollbar">
          <form id="categoryForm" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Image Upload Area */}
            <div>
              <label className="block text-sm font-semibold text-secondary mb-2">Category Image</label>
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
                    <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded-xl shadow-sm border border-border" />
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-secondary mb-2">Category Name <span className="text-red-500">*</span></label>
                <input 
                  {...register('categoryName')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary font-medium"
                  placeholder="e.g. Beverages"
                />
                {errors.categoryName && <p className="text-red-500 text-xs mt-1 font-medium">{errors.categoryName.message}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-secondary mb-2">Description</label>
                <textarea 
                  {...register('description')}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-secondary resize-none"
                  placeholder="Maximum 60 characters recommended."
                  rows="3"
                  maxLength={100}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-secondary mb-2">Status</label>
                <div className="flex gap-4">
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
            form="categoryForm"
            disabled={mutation.isPending}
            className="px-6 py-2.5 bg-primary hover:bg-orangeDark text-white font-bold rounded-xl transition-all shadow-sm shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {mutation.isPending ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
            ) : 'Save Category'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default CategoryForm;
