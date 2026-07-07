import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Settings2, Building2, Briefcase, Receipt, Ticket, 
  Bell, Shield, HardDrive, Palette, AlertTriangle 
} from 'lucide-react';
import { settingsService } from '../../services/settings.service';
import GeneralSettingsCard from '../../components/settings/GeneralSettingsCard';
import BusinessSettingsCard from '../../components/settings/BusinessSettingsCard';
import ReceiptSettingsCard from '../../components/settings/ReceiptSettingsCard';
import TokenSettingsCard from '../../components/settings/TokenSettingsCard';
import NotificationSettingsCard from '../../components/settings/NotificationSettingsCard';
import SecuritySettingsCard from '../../components/settings/SecuritySettingsCard';
import ThemeSettingsCard from '../../components/settings/ThemeSettingsCard';
import BackupCard from '../../components/settings/BackupCard';
import DangerZoneCard from '../../components/settings/DangerZoneCard';
import toast from 'react-hot-toast';

const SECTIONS = [
  { id: 'general', label: 'Canteen Info', icon: Building2 },
  { id: 'business', label: 'Business Settings', icon: Briefcase },
  { id: 'receipt', label: 'Receipt Settings', icon: Receipt },
  { id: 'token', label: 'Token Settings', icon: Ticket },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'backup', label: 'Backup & Restore', icon: HardDrive },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, color: 'text-red-500' }
];

const SettingsView = () => {
  const [activeSection, setActiveSection] = useState('general');
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.getSettings
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'general': return <GeneralSettingsCard settings={settings} />;
      case 'business': return <BusinessSettingsCard settings={settings} />;
      case 'receipt': return <ReceiptSettingsCard settings={settings} />;
      case 'token': return <TokenSettingsCard settings={settings} />;
      case 'notifications': return <NotificationSettingsCard settings={settings} />;
      case 'security': return <SecuritySettingsCard settings={settings} />;
      case 'theme': return <ThemeSettingsCard settings={settings} />;
      case 'backup': return <BackupCard settings={settings} />;
      case 'danger': return <DangerZoneCard settings={settings} />;
      default: return null;
    }
  };

  return (
    <div className="animate-in fade-in duration-500 pb-10 max-w-7xl mx-auto">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-border mb-6 flex items-center gap-3">
        <div className="p-3 bg-orange-100 text-primary rounded-xl">
          <Settings2 size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight">System Settings</h1>
          <p className="text-textLight mt-1 font-medium">Configure global application preferences.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 shrink-0 bg-white rounded-3xl shadow-sm border border-border p-4 sticky top-6">
          <nav className="space-y-1">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                    isActive 
                      ? 'bg-primary text-white shadow-md shadow-primary/20' 
                      : `text-textLight hover:bg-surface hover:text-secondary ${section.color || ''}`
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-white' : section.color || 'text-textLight'} />
                  {section.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 w-full min-w-0">
          {renderSection()}
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
