import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/settings.service';
import toast from 'react-hot-toast';
import { Shield, Save, Lock } from 'lucide-react';

const schema = z.object({
  minPasswordLength: z.coerce.number().min(4, 'Minimum length is 4'),
  sessionTimeout: z.coerce.number().min(1, 'Minimum 1 minute'),
  rememberLogin: z.boolean(),
  strongPassword: z.boolean(),
  twoFactor: z.boolean()
});

const ToggleSwitch = ({ label, description, name, register, disabled = false }) => (
  <div className={`flex items-center justify-between p-4 bg-surface rounded-2xl border border-transparent transition-colors ${disabled ? 'opacity-60 grayscale' : 'hover:border-primary/20'}`}>
    <div>
      <div className="flex items-center gap-2">
        <h4 className="font-semibold text-secondary">{label}</h4>
        {disabled && <span className="bg-orange-100 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Coming Soon</span>}
      </div>
      <p className="text-xs text-textLight mt-1">{description}</p>
    </div>
    <label className={`relative inline-flex items-center ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <input type="checkbox" className="sr-only peer" {...register(name)} disabled={disabled} />
      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
    </label>
  </div>
);

const SecuritySettingsCard = ({ settings }) => {
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings?.securitySettings || {
      minPasswordLength: 8,
      sessionTimeout: 120,
      rememberLogin: true,
      strongPassword: false,
      twoFactor: false
    }
  });

  const mutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings({ securitySettings: data }),
    onSuccess: () => {
      queryClient.invalidateQueries(['settings']);
      toast.success('Security Settings Saved');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const onSubmit = (data) => mutation.mutate(data);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
      <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="text-primary" size={24} />
          <h2 className="text-xl font-bold text-secondary">Security Settings</h2>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
          <Lock size={14} /> Encrypted
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Minimum Password Length</label>
            <input 
              type="number"
              {...register('minPasswordLength')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            {errors.minPasswordLength && <p className="text-xs text-red-500">{errors.minPasswordLength.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Session Timeout (Minutes)</label>
            <input 
              type="number"
              {...register('sessionTimeout')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
            {errors.sessionTimeout && <p className="text-xs text-red-500">{errors.sessionTimeout.message}</p>}
          </div>
          
          <div className="md:col-span-2 space-y-4 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-textLight uppercase tracking-wider">Access Policies</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ToggleSwitch 
                label="Remember Login" 
                description="Allow users to stay logged in across browser sessions."
                name="rememberLogin"
                register={register}
              />
              <ToggleSwitch 
                label="Require Strong Password" 
                description="Require uppercase, lowercase, numbers, and symbols."
                name="strongPassword"
                register={register}
              />
              <ToggleSwitch 
                label="Two-Factor Authentication" 
                description="Require an OTP sent to email/phone during login."
                name="twoFactor"
                register={register}
                disabled={true} // Coming soon as requested
              />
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

export default SecuritySettingsCard;
