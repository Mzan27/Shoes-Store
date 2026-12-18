import { Router } from 'express';
import { productController } from './product.controller.js';
import { metaController } from './meta.controller.js';
import { storeProductSchema } from './catalog.validator.js';
import { authenticate, requireAdmin } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/errorHandler.js';
import { asyncHandler } from '../../shared/utils/apiResponse.js';

export const catalogPublicRouter = Router();
catalogPublicRouter.get('/products', asyncHandler(productController.index));
catalogPublicRouter.get('/products/:id', asyncHandler(productController.show));
catalogPublicRouter.get('/categories', asyncHandler(metaController.categories));
catalogPublicRouter.get('/brands', asyncHandler(metaController.brands));

export const catalogAdminRouter = Router();
catalogAdminRouter.use(authenticate, requireAdmin);
catalogAdminRouter.post('/products', validate(storeProductSchema), asyncHandler(productController.store));
catalogAdminRouter.put('/products/:id', asyncHandler(productController.update));
catalogAdminRouter.delete('/products/:id', asyncHandler(productController.destroy));
catalogAdminRouter.post('/categories', asyncHandler(metaController.createCategory));
