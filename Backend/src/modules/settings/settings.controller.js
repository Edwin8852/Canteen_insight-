import settingsService from './settings.service.js';
import { successResponse } from '../../shared/utils/response.js';
import fs from 'fs';
import path from 'path';

class SettingsController {
  getSettings = async (req, res, next) => {
    try {
      const settings = await settingsService.getSettings();
      successResponse(res, 200, 'Settings retrieved successfully', settings);
    } catch (error) {
      next(error);
    }
  };

  updateSettings = async (req, res, next) => {
    try {
      let data = req.body;
      
      // Since FormData sends JSON as strings, we need to parse them back if they come as strings
      if (typeof data.businessSettings === 'string') data.businessSettings = JSON.parse(data.businessSettings);
      if (typeof data.receiptSettings === 'string') data.receiptSettings = JSON.parse(data.receiptSettings);
      if (typeof data.tokenSettings === 'string') data.tokenSettings = JSON.parse(data.tokenSettings);
      if (typeof data.notificationSettings === 'string') data.notificationSettings = JSON.parse(data.notificationSettings);
      if (typeof data.securitySettings === 'string') data.securitySettings = JSON.parse(data.securitySettings);
      if (typeof data.theme === 'string') data.theme = JSON.parse(data.theme);

      const existingSettings = await settingsService.getSettings();

      if (req.file) {
        data.logo = req.file.path.replace(/\\/g, '/');
        // Delete old logo
        if (existingSettings && existingSettings.logo) {
          const oldImagePath = path.join(process.cwd(), existingSettings.logo);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
      }

      const settings = await settingsService.updateSettings(data);
      successResponse(res, 200, 'Settings updated successfully', settings);
    } catch (error) {
      next(error);
    }
  };
}

export default new SettingsController();
