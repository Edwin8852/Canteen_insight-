import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/settings.service';
import toast from 'react-hot-toast';
import { UploadCloud, Building2, Save, X } from 'lucide-react';

const schema = z.object({
  canteenName: z.string().min(2, 'Name must be at least 2 characters'),
  ownerName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email format').optional().or(z.literal('')),
  gstNumber: z.string().optional(),
  address: z.string().optional()
});

const GeneralSettingsCard = ({ settings }) => {
  const queryClient = useQueryClient();
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(
    settings?.logo ? `http://localhost:5000/${settings.logo}` : null
  );

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      canteenName: settings?.canteenName || '',
      ownerName: settings?.ownerName || '',
      phone: settings?.phone || '',
      email: settings?.email || '',
      gstNumber: settings?.gstNumber || '',
      address: settings?.address || ''
    }
  });

  const mutation = useMutation({
    mutationFn: (formData) => settingsService.updateSettings(formData),
    onSuccess: () => {
      queryClient.invalidateQueries(['settings']);
      toast.success('Settings Saved Successfully');
      setLogoFile(null); // Clear file after upload
    },
    onError: () => toast.error('Failed to save settings')
  });

  const onSubmit = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => formData.append(key, data[key] || ''));
    if (logoFile) {
      formData.append('logo', logoFile);
    }
    mutation.mutate(formData);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
      <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center gap-3">
        <Building2 className="text-primary" size={24} />
        <h2 className="text-xl font-bold text-secondary">Canteen Information</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-secondary">Canteen Logo</label>
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center bg-surface overflow-hidden relative group cursor-pointer transition-colors hover:border-primary">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <UploadCloud className="text-gray-400 group-hover:text-primary transition-colors" />
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleLogoChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              <div className="text-sm text-textLight">
                <p>Upload your canteen's logo.</p>
                <p>Recommended size: 200x200px (PNG, JPG).</p>
                {logoFile && (
                  <button 
                    type="button" 
                    onClick={() => {
                      setLogoFile(null);
                      setLogoPreview(settings?.logo ? `http://localhost:5000/${settings.logo}` : null);
                    }}
                    className="mt-2 text-red-500 hover:text-red-600 flex items-center gap-1 font-medium"
                  >
                    <X size={14} /> Remove pending upload
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Canteen Name *</label>
            <input 
              {...register('canteenName')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="e.g. SRM Tech Park Canteen"
            />
            {errors.canteenName && <p className="text-xs text-red-500">{errors.canteenName.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Owner Name</label>
            <input 
              {...register('ownerName')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Phone Number</label>
            <input 
              {...register('phone')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Email Address</label>
            <input 
              {...register('email')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-secondary">GST Number</label>
            <input 
              {...register('gstNumber')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-secondary">Address</label>
            <textarea 
              {...register('address')}
              rows={3}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
            ></textarea>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-border">
          <button
            type="submit"
            disabled={(!isDirty && !logoFile) || mutation.isPending}
            className="px-6 py-2.5 bg-primary hover:bg-orangeDark text-white font-bold rounded-xl transition-all shadow-sm shadow-primary/20 disabled:opacity-50 flex items-center gap-2"
          >
            {mutation.isPending ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Save size={18} />
            )}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default GeneralSettingsCard;
