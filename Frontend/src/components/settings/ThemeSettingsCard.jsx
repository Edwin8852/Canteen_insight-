import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../../services/settings.service';
import toast from 'react-hot-toast';
import { Palette, Save, Moon, Sun, Monitor } from 'lucide-react';

const schema = z.object({
  mode: z.string(),
  primaryColor: z.string(),
  fontSize: z.string()
});

const ThemeOption = ({ icon: Icon, label, value, current, onChange }) => (
  <div 
    onClick={() => onChange(value)}
    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
      current === value ? 'border-primary bg-orange-50/50' : 'border-border bg-surface hover:border-primary/30'
    }`}
  >
    <Icon size={24} className={`mb-2 ${current === value ? 'text-primary' : 'text-textLight'}`} />
    <span className={`font-semibold ${current === value ? 'text-primary' : 'text-secondary'}`}>{label}</span>
  </div>
);

const ThemeSettingsCard = ({ settings }) => {
  const queryClient = useQueryClient();

  const { register, handleSubmit, setValue, watch, formState: { isDirty } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: settings?.theme || {
      mode: 'Light',
      primaryColor: '#F15A37',
      fontSize: 'Medium'
    }
  });

  const currentMode = watch('mode');
  const currentColor = watch('primaryColor');

  const mutation = useMutation({
    mutationFn: (data) => settingsService.updateSettings({ theme: data }),
    onSuccess: () => {
      queryClient.invalidateQueries(['settings']);
      toast.success('Theme Settings Saved');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const onSubmit = (data) => mutation.mutate(data);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
      <div className="px-6 py-5 border-b border-border bg-surface/50 flex items-center gap-3">
        <Palette className="text-primary" size={24} />
        <h2 className="text-xl font-bold text-secondary">Theme Preferences</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-8">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-textLight uppercase tracking-wider">Appearance</h3>
          <div className="grid grid-cols-3 gap-4">
            <ThemeOption 
              icon={Sun} label="Light" value="Light" 
              current={currentMode} onChange={(v) => setValue('mode', v, { shouldDirty: true })} 
            />
            <ThemeOption 
              icon={Moon} label="Dark" value="Dark" 
              current={currentMode} onChange={(v) => setValue('mode', v, { shouldDirty: true })} 
            />
            <ThemeOption 
              icon={Monitor} label="System" value="System" 
              current={currentMode} onChange={(v) => setValue('mode', v, { shouldDirty: true })} 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Primary Color</label>
            <div className="flex items-center gap-4">
              <input 
                type="color"
                {...register('primaryColor')}
                className="w-14 h-14 rounded-xl cursor-pointer border-0 p-0"
              />
              <div className="flex-1 px-4 py-2.5 bg-surface border border-transparent rounded-xl font-mono text-secondary">
                {currentColor}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-secondary">Interface Font Size</label>
            <select 
              {...register('fontSize')}
              className="w-full px-4 py-2.5 bg-surface border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer"
            >
              <option value="Small">Small</option>
              <option value="Medium">Medium (Default)</option>
              <option value="Large">Large</option>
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

export default ThemeSettingsCard;
