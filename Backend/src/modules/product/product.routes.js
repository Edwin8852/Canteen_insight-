import { Router } from 'express';
import productController from './product.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { createProductSchema, updateProductSchema } from './product.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';
import { upload } from '../../shared/middlewares/upload.middleware.js';

const router = Router();

// Protect all routes
router.use(protect);

router.get('/', productController.getAllProducts);
router.get('/stats', productController.getProductStats);
router.get('/:id', productController.getProductById);

// Restrict modify operations to Admin
router.use(restrictTo(ROLES.ADMIN));

router.post('/', upload.single('image'), validate(createProductSchema), productController.createProduct);
router.put('/:id', upload.single('image'), validate(updateProductSchema), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

export default router;
