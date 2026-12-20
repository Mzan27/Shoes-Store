import { Router } from 'express';

export const paymentPublicRouter = Router();

paymentPublicRouter.post('/payments/verify-khqr', (req, res) => {
  const amount = Number(req.body?.amount || 0);
  const currency = req.body?.currency || 'USD';

  return res.json({
    success: true,
    transactionId: `TXN-BAKONG-${Math.floor(10000000 + Math.random() * 89999999)}`,
    status: 'SUCCESS',
    paidAmount: amount,
    currency,
    merchantName: 'SHOES STORE STEPUP',
    timestamp: new Date().toISOString(),
  });
});
