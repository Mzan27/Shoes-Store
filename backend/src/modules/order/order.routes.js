import { Router } from 'express';
import { orderController } from './order.controller.js';
import { authenticate, requireAdmin } from '../../shared/middleware/auth.js';
import { asyncHandler } from '../../shared/utils/apiResponse.js';

export const orderPublicRouter = Router();
orderPublicRouter.post('/orders', asyncHandler(orderController.store));
orderPublicRouter.get('/orders/track/:query/stream', asyncHandler(orderController.streamTrack));
orderPublicRouter.get('/orders/track/:query', asyncHandler(orderController.track));

export const orderAdminRouter = Router();
orderAdminRouter.use(authenticate, requireAdmin);
orderAdminRouter.get('/', asyncHandler(orderController.index));
orderAdminRouter.get('/:id', asyncHandler(orderController.show));
orderAdminRouter.put('/:id/status', asyncHandler(orderController.updateStatus));
orderAdminRouter.delete('/:id', asyncHandler(orderController.destroy));
orderAdminRouter.delete('/', asyncHandler(orderController.clear));
