import React, { useState, useEffect, useRef } from 'react';
import { X, UploadCloud, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { categoryService } from '../../services/category.service';
import { productService } from '../../services/product.service';
import { comboService } from '../../services/comboService';
import toast from 'react-hot-toast';

const ComboModal = ({ isOpen, onClose, combo, onSave }) => {
  const [formData, setFormData] = useState({
    comboName: '',
    description: '',
    categoryId: '',
    price: '',
    originalPrice: '',
    discount: '',
    availableQuantity: '',
    preparationTime: '',
    status: 'Active',
    productIds: []
  });

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchDependencies();
      if (combo) {
        setFormData({
          comboName: combo.comboName || '',
          description: combo.description || '',
          categoryId: combo.categoryId || '',
          price: combo.price || '',
          originalPrice: combo.originalPrice || '',
          discount: combo.discount || '',
          availableQuantity: combo.availableQuantity || '',
          preparationTime: combo.preparationTime || '',
          status: combo.status || 'Active',
          productIds: combo.products ? combo.products.map(p => p.id) : []
        });
        setImagePreview(combo.image ? `http://localhost:5000${combo.image}` : null);
      } else {
        resetForm();
      }
    }
  }, [isOpen, combo]);

  const fetchDependencies = async () => {
    try {
      const [cats, prods] = await Promise.all([
        categoryService.getAll(),
        productService.getAll()
      ]);
      setCategories(cats || []);
      setProducts(prods || []);
    } catch (error) {
      toast.error('Failed to load categories or products');
    }
  };

  const resetForm = () => {
    setFormData({
      comboName: '',
      description: '',
      categoryId: '',
      price: '',
      originalPrice: '',
      discount: '',
      availableQuantity: '',
      preparationTime: '',
      status: 'Active',
      productIds: []
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Auto calculate discount if prices change
      if (name === 'price' || name === 'originalPrice') {
        const original = parseFloat(name === 'originalPrice' ? value : prev.originalPrice);
        const current = parseFloat(name === 'price' ? value : prev.price);
        if (original && current && original > 0) {
          newData.discount = Math.round(((original - current) / original) * 100);
        } else {
          newData.discount = '';
        }
      }
      return newData;
    });
  };

  const handleProductToggle = (productId) => {
    setFormData(prev => {
      const productIds = prev.productIds.includes(productId)
        ? prev.productIds.filter(id => id !== productId)
        : [...prev.productIds, productId];
      return { ...prev, productIds };
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.productIds.length === 0) {
      toast.error('Please select at least one product');
      return;
    }

    try {
      setIsLoading(true);
      let imageUrl = combo?.image || '';

      if (imageFile) {
        const uploadRes = await comboService.uploadImage(imageFile);
        if (uploadRes.status === 'success') {
          imageUrl = uploadRes.data.imageUrl;
        }
      }

      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : null,
        discount: formData.discount ? parseFloat(formData.discount) : null,
        availableQuantity: formData.availableQuantity ? parseInt(formData.availableQuantity, 10) : null,
        preparationTime: formData.preparationTime ? parseInt(formData.preparationTime, 10) : null,
        image: imageUrl,
        categoryId: formData.categoryId || null
      };

      if (combo) {
        await comboService.updateCombo(combo.id, payload);
        toast.success('Combo updated successfully');
      } else {
        await comboService.createCombo(payload);
        toast.success('Combo created successfully');
      }
      onSave();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-border"
        >
          <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
            <h2 className="text-2xl font-bold text-secondary">
              {combo ? 'Edit Combo' : 'Create New Combo'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
              <X size={20} className="text-gray-500" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 p-6">
            <form id="combo-form" onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Left Column: Details */}
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-secondary mb-1.5">Combo Name *</label>
                    <input 
                      type="text" 
                      name="comboName" 
                      required
                      value={formData.comboName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      placeholder="e.g. Breakfast Special"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-secondary mb-1.5">Category</label>
                    <select 
                      name="categoryId" 
                      value={formData.categoryId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all bg-white"
                    >
                      <option value="">Select a category</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.categoryName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-secondary mb-1.5">Description</label>
                    <textarea 
                      name="description" 
                      rows="3"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                      placeholder="Describe what's included..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-secondary mb-1.5">Price (₹) *</label>
                      <input 
                        type="number" 
                        name="price"
                        required
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-secondary mb-1.5">Original Price (₹)</label>
                      <input 
                        type="number" 
                        name="originalPrice"
                        min="0"
                        step="0.01"
                        value={formData.originalPrice}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-secondary mb-1.5">Discount (%)</label>
                      <input 
                        type="number" 
                        name="discount"
                        min="0"
                        max="100"
                        value={formData.discount}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all bg-gray-50"
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-secondary mb-1.5">Qty</label>
                      <input 
                        type="number" 
                        name="availableQuantity"
                        min="0"
                        value={formData.availableQuantity}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-secondary mb-1.5">Prep (mins)</label>
                      <input 
                        type="number" 
                        name="preparationTime"
                        min="0"
                        value={formData.preparationTime}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      />
                    </div>
                  </div>

                </div>

                {/* Right Column: Image & Products */}
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-secondary mb-1.5">Combo Image</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className={`relative border-2 border-dashed rounded-2xl h-48 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all ${imagePreview ? 'border-primary/50 bg-primary/5' : 'border-gray-300 hover:border-primary/50 hover:bg-gray-50'}`}
                    >
                      {imagePreview ? (
                        <>
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                            <span className="text-white font-medium flex items-center gap-2"><UploadCloud size={18}/> Change Image</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-4">
                          <ImageIcon className="mx-auto text-gray-400 mb-2" size={32} />
                          <p className="text-sm font-medium text-gray-600">Click to upload image</p>
                          <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP up to 5MB</p>
                        </div>
                      )}
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        accept="image/jpeg, image/png, image/webp" 
                        className="hidden" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-secondary mb-1.5">Included Products *</label>
                    <div className="border border-gray-200 rounded-xl max-h-48 overflow-y-auto p-2 bg-gray-50">
                      {products.map(product => (
                        <label key={product.id} className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors border border-transparent hover:border-gray-100 shadow-sm">
                          <input 
                            type="checkbox"
                            checked={formData.productIds.includes(product.id)}
                            onChange={() => handleProductToggle(product.id)}
                            className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                          />
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-secondary">{product.productName}</span>
                            <span className="text-xs text-gray-500">₹{product.sellingPrice}</span>
                          </div>
                        </label>
                      ))}
                      {products.length === 0 && (
                        <div className="text-center p-4 text-sm text-gray-500">No products available.</div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-secondary mb-1.5">Status</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="status" value="Active" checked={formData.status === 'Active'} onChange={handleInputChange} className="text-primary focus:ring-primary" />
                        <span className="text-sm font-medium">Active</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="status" value="Inactive" checked={formData.status === 'Inactive'} onChange={handleInputChange} className="text-primary focus:ring-primary" />
                        <span className="text-sm font-medium">Inactive</span>
                      </label>
                    </div>
                  </div>

                </div>
              </div>
            </form>
          </div>

          <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl font-semibold text-gray-600 hover:bg-gray-200 transition-colors">
              Cancel
            </button>
            <button type="submit" form="combo-form" disabled={isLoading} className="px-5 py-2.5 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/20 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : null}
              {combo ? 'Update Combo' : 'Create Combo'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ComboModal;
