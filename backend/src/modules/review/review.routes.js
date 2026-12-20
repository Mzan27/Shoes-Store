import { Router } from 'express';
import { store } from '../../config/firestore.js';
import { authenticate, requireAdmin } from '../../shared/middleware/auth.js';
import { asyncHandler, sendCreated, sendError, sendSuccess } from '../../shared/utils/apiResponse.js';

async function recalcProductRating(productId) {
  if (!productId) return;
  const all = await store.list('reviews');
  const productReviews = all.filter((r) => r.productId === productId);
  const count = productReviews.length;
  const avg = count
    ? Number((productReviews.reduce((s, r) => s + Number(r.rating || 5), 0) / count).toFixed(1))
    : 5.0;
  await store.update('products', productId, { rating: avg, reviewCount: count });
}

export const reviewPublicRouter = Router();
reviewPublicRouter.get('/reviews', asyncHandler(async (_req, res) => {
  const rows = await store.list('reviews');
  rows.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return sendSuccess(res, rows);
}));
reviewPublicRouter.post('/reviews', asyncHandler(async (req, res) => {
  const productId = String(req.body?.productId || '').trim();
  if (!productId) return sendError(res, 'productId is required', 422);

  const id = `rev-${Date.now()}`;
  const now = new Date().toISOString();
  const created = await store.set('reviews', id, {
    productId,
    customerName: req.body?.customerName || 'Anonymous Shoe Lover',
    rating: Math.min(5, Math.max(1, parseInt(req.body?.rating ?? 5, 10))),
    comment: req.body?.comment || '',
    status: 'Approved',
    date: now.slice(0, 10),
    createdAt: now,
  });
  await recalcProductRating(productId);
  return sendCreated(res, created, 'Review submitted successfully');
}));

export const reviewAdminRouter = Router();
reviewAdminRouter.use(authenticate, requireAdmin);
reviewAdminRouter.get('/', asyncHandler(async (_req, res) => {
  const rows = await store.list('reviews');
  rows.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return sendSuccess(res, rows);
}));
reviewAdminRouter.delete('/:id', asyncHandler(async (req, res) => {
  const existing = await store.get('reviews', req.params.id);
  if (existing) {
    await store.remove('reviews', req.params.id);
    await recalcProductRating(existing.productId);
  }
  return sendSuccess(res, null, 'Review deleted');
}));
