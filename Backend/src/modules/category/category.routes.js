import { Router } from 'express';
import categoryController from './category.controller.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { createCategorySchema, updateCategorySchema } from './category.validation.js';
import { protect } from '../../shared/middlewares/auth.middleware.js';
import { restrictTo } from '../../shared/middlewares/role.middleware.js';
import { ROLES } from '../../shared/constants/roles.js';
import { upload } from '../../shared/middlewares/upload.middleware.js';

const router = Router();

// Protect all routes
router.use(protect);

router.get('/', categoryController.getAllCategories);
router.get('/stats', categoryController.getStats);
router.get('/:id', categoryController.getCategoryById);

// Restrict modify operations to Admin
router.use(restrictTo(ROLES.ADMIN));

router.post('/', upload.single('image'), validate(createCategorySchema), categoryController.createCategory);
router.put('/:id', upload.single('image'), validate(updateCategorySchema), categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

export default router;
