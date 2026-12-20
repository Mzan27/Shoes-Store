import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { corsMiddleware } from './config/cors.js';
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';

// Feature Module Routers
import { authRouter } from './modules/auth/auth.routes.js';
import { catalogAdminRouter, catalogPublicRouter } from './modules/catalog/catalog.routes.js';
import { orderAdminRouter, orderPublicRouter } from './modules/order/order.routes.js';
import { couponAdminRouter, couponPublicRouter } from './modules/coupon/coupon.routes.js';
import { reviewAdminRouter, reviewPublicRouter } from './modules/review/review.routes.js';
import { paymentPublicRouter } from './modules/payment/payment.routes.js';
import { adminTelegramRouter } from './modules/notification/telegram.routes.js';
import { adminCoreRouter, healthPublicRouter } from './modules/admin/admin.routes.js';
import { uploadAdminRouter, UPLOADS_DIR } from './modules/upload/upload.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Security & Core Middleware
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(corsMiddleware);
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded real product images
  app.use('/uploads/products', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  // Basic rate limit on API routes
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      max: 240,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  // Mount Feature Modules under /api/v1
  const v1 = express.Router();
  v1.use('/auth', authRouter);
  v1.use('/', catalogPublicRouter);
  v1.use('/', orderPublicRouter);
  v1.use('/', couponPublicRouter);
  v1.use('/', reviewPublicRouter);
  v1.use('/', paymentPublicRouter);
  v1.use('/', healthPublicRouter);

  // Admin Protected Feature Modules under /api/v1/admin
  v1.use('/admin', adminCoreRouter);
  v1.use('/admin', catalogAdminRouter);
  v1.use('/admin/orders', orderAdminRouter);
  v1.use('/admin/coupons', couponAdminRouter);
  v1.use('/admin/reviews', reviewAdminRouter);
  v1.use('/admin/telegram', adminTelegramRouter);
  v1.use('/admin/uploads', uploadAdminRouter);

  app.use('/api/v1', v1);

  // 404 & Error Handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
