import { Router } from 'express';
import { store } from '../../config/firestore.js';
import { authenticate, requireAdmin } from '../../shared/middleware/auth.js';
import { asyncHandler, sendCreated, sendError, sendSuccess } from '../../shared/utils/apiResponse.js';

export const couponPublicRouter = Router();
couponPublicRouter.post('/coupons/validate', asyncHandler(async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const subtotal = Number(req.body?.subtotal || 0);

  if (!code) return sendError(res, 'សូមបញ្ចូលកូដបញ្ចុះតម្លៃ', 400);

  const all = await store.list('coupons');
  const coupon = all.find((c) => String(c.code || c.id || '').toUpperCase() === code && c.active !== false);
  if (!coupon) return sendError(res, 'កូដបញ្ចុះតម្លៃមិនត្រឹមត្រូវ ឬផុតកំណត់', 404);

  const minSpend = Number(coupon.minSpend || 0);
  if (minSpend > 0 && subtotal < minSpend) {
    return sendError(res, `កូដនេះអាចប្រើបានសម្រាប់ទំនិញចាប់ពី $${minSpend} ឡើងទៅ`, 400);
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') discount = (subtotal * Number(coupon.discountValue)) / 100;
  else if (coupon.discountType === 'fixed') discount = Math.min(subtotal, Number(coupon.discountValue));
  else if (coupon.discountType === 'shipping') discount = 2.0;

  return sendSuccess(res, {
    code: coupon.code || coupon.id,
    discount: Number(discount.toFixed(2)),
    discountAmount: Number(discount.toFixed(2)),
    description: coupon.description || '',
    type: coupon.discountType,
  });
}));

export const couponAdminRouter = Router();
couponAdminRouter.use(authenticate, requireAdmin);
couponAdminRouter.get('/', asyncHandler(async (_req, res) => {
  const data = await store.list('coupons');
  return sendSuccess(res, data);
}));
couponAdminRouter.post('/', asyncHandler(async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  if (!code) return sendError(res, 'Coupon code is required', 422);

  const created = await store.set('coupons', code, {
    code,
    discountType: req.body?.discountType || 'percentage',
    discountValue: Number(req.body?.discountValue ?? 10),
    minSpend: Number(req.body?.minSpend ?? 0),
    description: req.body?.description || '',
    active: req.body?.active !== false,
  });
  return sendCreated(res, created, 'Coupon created successfully');
}));
