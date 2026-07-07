import SystemSettings from './settings.model.js';

class SettingsService {
  async getSettings() {
    let settings = await SystemSettings.findOne();
    if (!settings) {
      settings = await SystemSettings.create({}); // Creates default settings
    }
    return settings;
  }

  async updateSettings(data) {
    let settings = await SystemSettings.findOne();
    
    if (!settings) {
      settings = await SystemSettings.create(data);
    } else {
      // For JSONB fields, we need to merge them to not lose partial nested data
      const mergedBusinessSettings = { ...settings.businessSettings, ...(data.businessSettings || {}) };
      const mergedReceiptSettings = { ...settings.receiptSettings, ...(data.receiptSettings || {}) };
      const mergedTokenSettings = { ...settings.tokenSettings, ...(data.tokenSettings || {}) };
      const mergedNotificationSettings = { ...settings.notificationSettings, ...(data.notificationSettings || {}) };
      const mergedSecuritySettings = { ...settings.securitySettings, ...(data.securitySettings || {}) };
      const mergedTheme = { ...settings.theme, ...(data.theme || {}) };

      await settings.update({
        ...data,
        businessSettings: mergedBusinessSettings,
        receiptSettings: mergedReceiptSettings,
        tokenSettings: mergedTokenSettings,
        notificationSettings: mergedNotificationSettings,
        securitySettings: mergedSecuritySettings,
        theme: mergedTheme
      });
    }
    
    return settings;
  }
}

export default new SettingsService();
