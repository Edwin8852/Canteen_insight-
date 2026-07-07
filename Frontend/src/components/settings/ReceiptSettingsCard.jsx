import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/settings.service';
import toast from 'react-hot-toast';
import { Receipt, Save, Eye } from 'lucide-react';

const schema = z.object({
  header: z.string().optional(),
  footer: z.string().optional(),
  showLogo: z.boolean(),
  showGST: z.boolean(),
  showQR: z.boolean(),
  paperWidth: z.string()
});

const ReceiptSettingsCard = ({ settings }) => {
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings?.receiptSettings || {
      header: '',
      footer: 'Thank You!',
      showLogo: true,
      showGST: true,
      showQR: false,
      paperWidth: '80mm'
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings({ receiptSettings: data }),
    onSuccess: () => {
      queryClient.invalidateQueries(['settings']);
      toast.success('Receipt Settings Saved');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const onSubmit = (data) => mutation.mutate(data);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
      <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Receipt className="text-primary" size={24} />
          <h2 className="text-xl font-bold text-secondary">Receipt Settings</h2>
        </div>
        <button type="button" className="text-sm font-semibold text-primary hover:text-orangeDark flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-lg transition-colors">
          <Eye size={16} /> Preview
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-secondary">Receipt Header text</label>
            <textarea 
              {...register('header')}
              rows={2}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
              placeholder="e.g. Welcome to our Canteen!"
            ></textarea>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-secondary">Receipt Footer text</label>
            <textarea 
              {...register('footer')}
              rows={2}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
              placeholder="e.g. Thank you for your purchase!"
            ></textarea>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Paper Width</label>
            <select 
              {...register('paperWidth')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
            >
              <option value="58mm">58mm (Small Thermal)</option>
              <option value="80mm">80mm (Standard Thermal)</option>
            </select>
          </div>
          
          <div className="md:col-span-2 space-y-4 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-secondary">Visibility Toggles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex items-center gap-3 p-3 bg-surface rounded-xl cursor-pointer hover:bg-orange-50 transition-colors border border-transparent hover:border-primary/20">
                <input type="checkbox" {...register('showLogo')} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="font-medium text-secondary">Show Logo</span>
              </label>
              
              <label className="flex items-center gap-3 p-3 bg-surface rounded-xl cursor-pointer hover:bg-orange-50 transition-colors border border-transparent hover:border-primary/20">
                <input type="checkbox" {...register('showGST')} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="font-medium text-secondary">Show GST</span>
              </label>

              <label className="flex items-center gap-3 p-3 bg-surface rounded-xl cursor-pointer hover:bg-orange-50 transition-colors border border-transparent hover:border-primary/20">
                <input type="checkbox" {...register('showQR')} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="font-medium text-secondary">Show QR Code</span>
              </label>
            </div>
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

export default ReceiptSettingsCard;
