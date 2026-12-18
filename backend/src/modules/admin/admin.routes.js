import { Router } from 'express';
import { store } from '../../config/firestore.js';
import { env } from '../../config/env.js';
import { authenticate, requireAdmin } from '../../shared/middleware/auth.js';
import { asyncHandler, sendSuccess } from '../../shared/utils/apiResponse.js';

const PUBLIC_SETTING_KEYS = [
  'storeName',
  'contactEmail',
  'contactPhone',
  'address',
  'freeShippingThreshold',
  'shippingFeePhnomPenh',
  'shippingFeeProvince',
  'khqrMerchantName',
];

export const healthPublicRouter = Router();

healthPublicRouter.get('/health', asyncHandler(async (_req, res) => {
  const health = await store.healthCheck();
  return sendSuccess(res, {
    status: health.connected ? 'healthy' : 'degraded',
    service: 'StepUp Shoes Node.js + Firebase API',
    environment: env.nodeEnv,
    database: health.connected ? `connected (${health.driver})` : 'disconnected',
    projectId: health.projectId,
    timestamp: new Date().toISOString(),
  });
}));

healthPublicRouter.get('/settings/public', asyncHandler(async (_req, res) => {
  const settings = (await store.get('settings', 'store')) || {};
  const data = {};
  for (const key of PUBLIC_SETTING_KEYS) {
    if (settings[key] !== undefined) data[key] = settings[key];
  }
  return sendSuccess(res, data);
}));

export const adminCoreRouter = Router();
adminCoreRouter.use(authenticate, requireAdmin);

adminCoreRouter.get('/dashboard', asyncHandler(async (_req, res) => {
  const [orders, products, reviews] = await Promise.all([
    store.list('orders'),
    store.list('products'),
    store.list('reviews'),
  ]);

  orders.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  const totalSales = orders
    .filter((o) => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const pendingOrders = orders.filter((o) => ['Pending', 'Processing'].includes(o.orderStatus)).length;
  const completedOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;
  const lowStockProducts = products.filter((p) => Number(p.stock || 0) < 15);

  const categoryBreakdown = {};
  for (const p of products) {
    const cat = p.category || 'other';
    categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
  }

  return sendSuccess(res, {
    metrics: {
      totalSales: Number(totalSales.toFixed(2)),
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      totalReviews: reviews.length,
    },
    recentOrders: orders.slice(0, 5),
    lowStockProducts: lowStockProducts.slice(0, 5),
    categoryBreakdown,
  });
}));

adminCoreRouter.get('/settings', asyncHandler(async (_req, res) => {
  const settings = (await store.get('settings', 'store')) || {};
  const { id: _id, ...data } = settings;
  return sendSuccess(res, data);
}));

adminCoreRouter.put('/settings', asyncHandler(async (req, res) => {
  const updated = await store.update('settings', 'store', req.body || {});
  const { id: _id, ...data } = updated || {};
  return sendSuccess(res, data, 'Settings updated successfully');
}));

adminCoreRouter.get('/database/status', asyncHandler(async (_req, res) => {
  return sendSuccess(res, store.getStatus());
}));

adminCoreRouter.post('/database/test-connect', asyncHandler(async (_req, res) => {
  const health = await store.healthCheck();
  const status = store.getStatus();
  return sendSuccess(
    res,
    { ...status, health },
    status.connected
      ? `Connected to Firebase Cloud Firestore (${status.projectId})`
      : `Running in In-Memory fallback mode. Place service-account.json in backend/ to connect to ${status.projectId}.`
  );
}));
