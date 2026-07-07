import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/settings.service';
import toast from 'react-hot-toast';
import { Ticket, Save } from 'lucide-react';

const schema = z.object({
  startNumber: z.coerce.number().min(1, 'Must be at least 1'),
  autoResetDaily: z.boolean(),
  prefix: z.string().optional(),
  maxActiveTokens: z.coerce.number().min(1),
  soundEnabled: z.boolean(),
  announcementEnabled: z.boolean()
});

const TokenSettingsCard = ({ settings }) => {
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings?.tokenSettings || {
      startNumber: 1,
      autoResetDaily: true,
      prefix: 'T-',
      maxActiveTokens: 100,
      soundEnabled: true,
      announcementEnabled: false
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings({ tokenSettings: data }),
    onSuccess: () => {
      queryClient.invalidateQueries(['settings']);
      toast.success('Token Settings Saved');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const onSubmit = (data) => mutation.mutate(data);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
      <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center gap-3">
        <Ticket className="text-primary" size={24} />
        <h2 className="text-xl font-bold text-secondary">Token Settings</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Starting Token Number</label>
            <input 
              type="number"
              {...register('startNumber')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            {errors.startNumber && <p className="text-xs text-red-500">{errors.startNumber.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Token Prefix</label>
            <input 
              {...register('prefix')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="e.g. T-"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Maximum Active Tokens</label>
            <input 
              type="number"
              {...register('maxActiveTokens')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>
          
          <div className="md:col-span-2 space-y-4 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-secondary">Token Behaviors</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex items-center gap-3 p-3 bg-surface rounded-xl cursor-pointer hover:bg-orange-50 transition-colors border border-transparent hover:border-primary/20">
                <input type="checkbox" {...register('autoResetDaily')} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="font-medium text-secondary">Auto Reset Daily</span>
              </label>
              
              <label className="flex items-center gap-3 p-3 bg-surface rounded-xl cursor-pointer hover:bg-orange-50 transition-colors border border-transparent hover:border-primary/20">
                <input type="checkbox" {...register('soundEnabled')} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="font-medium text-secondary">Token Display Sound</span>
              </label>

              <label className="flex items-center gap-3 p-3 bg-surface rounded-xl cursor-pointer hover:bg-orange-50 transition-colors border border-transparent hover:border-primary/20">
                <input type="checkbox" {...register('announcementEnabled')} className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                <span className="font-medium text-secondary">Enable Announcement</span>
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

export default TokenSettingsCard;
