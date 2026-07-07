import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/settings.service';
import toast from 'react-hot-toast';
import { Bell, Save } from 'lucide-react';

const schema = z.object({
  email: z.boolean(),
  sms: z.boolean(),
  browser: z.boolean(),
  lowStock: z.boolean(),
  paymentAlerts: z.boolean(),
  orderAlerts: z.boolean()
});

const ToggleSwitch = ({ label, description, name, register }) => (
  <div className="flex items-center justify-between p-4 bg-surface rounded-2xl border border-transparent hover:border-primary/20 transition-colors">
    <div>
      <h4 className="font-semibold text-secondary">{label}</h4>
      <p className="text-xs text-textLight mt-1">{description}</p>
    </div>
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" className="sr-only peer" {...register(name)} />
      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
    </label>
  </div>
);

const NotificationSettingsCard = ({ settings }) => {
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings?.notificationSettings || {
      email: true,
      sms: false,
      browser: true,
      lowStock: true,
      paymentAlerts: true,
      orderAlerts: true
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings({ notificationSettings: data }),
    onSuccess: () => {
      queryClient.invalidateQueries(['settings']);
      toast.success('Notification Settings Saved');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const onSubmit = (data) => mutation.mutate(data);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
      <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center gap-3">
        <Bell className="text-primary" size={24} />
        <h2 className="text-xl font-bold text-secondary">Notification Settings</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-textLight uppercase tracking-wider">Channels</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ToggleSwitch 
              label="Email Notifications" 
              description="Receive daily summaries and critical alerts via email."
              name="email"
              register={register}
            />
            <ToggleSwitch 
              label="SMS Notifications" 
              description="Get instant text messages for urgent issues."
              name="sms"
              register={register}
            />
            <ToggleSwitch 
              label="Browser Notifications" 
              description="Receive push notifications in your browser while app is open."
              name="browser"
              register={register}
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-gray-100">
          <h3 className="text-sm font-semibold text-textLight uppercase tracking-wider">Alert Types</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ToggleSwitch 
              label="Low Stock Alerts" 
              description="Notify when inventory items fall below minimum threshold."
              name="lowStock"
              register={register}
            />
            <ToggleSwitch 
              label="Payment Alerts" 
              description="Notify on failed or refunded payments."
              name="paymentAlerts"
              register={register}
            />
            <ToggleSwitch 
              label="Order Alerts" 
              description="Notify when new large orders are placed."
              name="orderAlerts"
              register={register}
            />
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

export default NotificationSettingsCard;
