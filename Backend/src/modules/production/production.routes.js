import { Router } from 'express';
import productionController from './production.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { logProductionSchema } from './production.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';

const router = Router();

// Protect all routes
router.use(protect);

router.get('/daily', productionController.getProductionByDate);
router.get('/product/:productId', productionController.getProductionHistoryByProduct);

// Both Admin and Staff (e.g. cooks/bakers) can log production
router.post('/log', validate(logProductionSchema), productionController.logProduction);

export default router;
