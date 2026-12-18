import { Router } from 'express';
import { telegramController } from './telegram.controller.js';
import { authenticate, requireAdmin } from '../../shared/middleware/auth.js';
import { asyncHandler } from '../../shared/utils/apiResponse.js';

export const adminTelegramRouter = Router();
adminTelegramRouter.use(authenticate, requireAdmin);

adminTelegramRouter.get('/logs', asyncHandler(telegramController.logs));
adminTelegramRouter.post('/test', asyncHandler(telegramController.test));
adminTelegramRouter.delete('/logs/:id', asyncHandler(telegramController.destroy));
adminTelegramRouter.delete('/logs', asyncHandler(telegramController.clear));
