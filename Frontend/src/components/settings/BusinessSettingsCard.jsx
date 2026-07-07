import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/settings.service';
import toast from 'react-hot-toast';
import { Briefcase, Save } from 'lucide-react';

const schema = z.object({
  currency: z.string().min(1, 'Currency is required'),
  taxPercentage: z.coerce.number().min(0).max(100, 'Tax cannot exceed 100%'),
  serviceChargePercentage: z.coerce.number().min(0).max(100, 'Service charge cannot exceed 100%'),
  defaultOrderStatus: z.string().min(1, 'Default status is required'),
  kitchenAutoRefresh: z.coerce.number().min(10)
});

const BusinessSettingsCard = ({ settings }) => {
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings?.businessSettings || {
      currency: 'INR',
      taxPercentage: 0,
      serviceChargePercentage: 0,
      defaultOrderStatus: 'Waiting',
      kitchenAutoRefresh: 30
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings({ businessSettings: data }),
    onSuccess: () => {
      queryClient.invalidateQueries(['settings']);
      toast.success('Business Settings Saved');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
      <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center gap-3">
        <Briefcase className="text-primary" size={24} />
        <h2 className="text-xl font-bold text-secondary">Business Settings</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Base Currency</label>
            <select 
              {...register('currency')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Tax Percentage (%)</label>
            <input 
              type="number"
              step="0.01"
              {...register('taxPercentage')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            {errors.taxPercentage && <p className="text-xs text-red-500">{errors.taxPercentage.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Service Charge (%)</label>
            <input 
              type="number"
              step="0.01"
              {...register('serviceChargePercentage')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            {errors.serviceChargePercentage && <p className="text-xs text-red-500">{errors.serviceChargePercentage.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Default Order Status</label>
            <select 
              {...register('defaultOrderStatus')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
            >
              <option value="Waiting">Waiting</option>
              <option value="Preparing">Preparing</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Kitchen Auto Refresh</label>
            <select 
              {...register('kitchenAutoRefresh')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
            >
              <option value="15">Every 15 Seconds</option>
              <option value="30">Every 30 Seconds</option>
              <option value="60">Every 60 Seconds</option>
              <option value="120">Every 2 Minutes</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-border">
          <button
            type="submit"
            disabled={!isDirty || mutation.isPending}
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

export default BusinessSettingsCard;
