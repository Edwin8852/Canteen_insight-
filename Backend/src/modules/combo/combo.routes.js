import { Router } from 'express';
import comboController from './combo.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { createComboSchema, updateComboSchema } from './combo.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

// Protect all routes
router.use(protect);

router.get('/', comboController.getAllCombos);
router.get('/:id', comboController.getComboById);

// Restrict modify operations to Admin
router.use(restrictTo(ROLES.ADMIN));

router.post('/', validate(createComboSchema), comboController.createCombo);
router.put('/:id', validate(updateComboSchema), comboController.updateCombo);
router.delete('/:id', comboController.deleteCombo);

export default router;
