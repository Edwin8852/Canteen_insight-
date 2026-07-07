import { Router } from 'express';
import settingsController from './settings.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { updateSettingsSchema } from './settings.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';
import { upload } from '../../shared/middlewares/upload.middleware.js';

const router = Router();

// Settings are global, but modifying them should be Admin only.
router.use(protect);

router.get('/', settingsController.getSettings);

router.put(
  '/', 
  restrictTo(ROLES.ADMIN), 
  upload.single('logo'), 
  validate(updateSettingsSchema), 
  settingsController.updateSettings
);

// We can map POST to PUT as well since the user requested POST /settings
router.post(
  '/', 
  restrictTo(ROLES.ADMIN), 
  upload.single('logo'), 
  validate(updateSettingsSchema), 
  settingsController.updateSettings
);

export default router;
