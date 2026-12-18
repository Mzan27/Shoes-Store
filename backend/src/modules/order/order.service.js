import { EventEmitter } from 'node:events';
import { store } from '../../config/firestore.js';
import { orderRepository } from './order.repository.js';
import { telegramService } from '../notification/telegram.service.js';

export const orderEvents = new EventEmitter();
orderEvents.setMaxListeners(100);

export function matchesOrderQuery(order, query) {
  if (!order) return false;
  const q = String(query || '').trim().toLowerCase();
  const cleanQ = q.replace(/#/g, '');
  const cleanPhone = cleanQ.replace(/\s+/g, '');
  if (!cleanQ) return false;

  const idLow = String(order.id || '').toLowerCase();
  const idClean = idLow.replace(/#/g, '');
  const trackingClean = String(order.trackingNumber || '').toLowerCase().replace(/#/g, '');
  const phoneClean = String(order.customerPhone || '').replace(/\s+/g, '').toLowerCase();

  return (
    idLow === q ||
    idClean === cleanQ ||
    (trackingClean && trackingClean === cleanQ) ||
    (cleanPhone.length >= 6 && phoneClean === cleanPhone)
  );
}

export const orderService = {
  list(status, search) {
    return orderRepository.list(status, search);
  },

  findById(id) {
    return orderRepository.findById(id);
  },

  track(query) {
    return orderRepository.track(query);
  },

  trackAll(query) {
    return orderRepository.trackAll(query);
  },

  async create(payload) {
    const items = Array.isArray(payload.items) ? payload.items : [];
    const orderId = `STEP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const paymentMethod = payload.paymentMethod || 'KHQR';
    const paymentStatus = payload.paymentStatus || (paymentMethod === 'KHQR' ? 'Paid' : 'Pending');
    const shipping = payload.shippingAddress || {};

    const nowIso = new Date().toISOString();
    const timeline = [
      {
        time: nowIso,
        status: 'Order Placed',
        note: `អតិថិជនបានបញ្ជាទិញដោយជោគជ័យតាម ${paymentMethod}`,
      },
      {
        time: nowIso,
        status: 'Confirmed',
        note: 'ប្រព័ន្ធបានបញ្ជាក់ការបញ្ជាទិញ និងជូនដំណឹងទៅម្ចាស់ហាងតាម Telegram',
      },
    ];

    const order = await orderRepository.create({
      id: orderId,
      customerName: payload.customerName || payload.customer?.name || 'អតិថិជន',
      customerPhone: payload.customerPhone || payload.customer?.phone || '',
      customerEmail: payload.customerEmail || payload.customer?.email || 'customer@example.com',
      shippingAddress: {
        province: payload.province || shipping.province || 'Phnom Penh',
        district: payload.district || shipping.district || '',
        streetAddress: payload.streetAddress || shipping.streetAddress || '',
        deliveryNotes: payload.deliveryNotes || shipping.deliveryNotes || '',
      },
      subtotal: Number(payload.subtotal || 0),
      discountAmount: Number(payload.discountAmount || 0),
      couponCode: payload.couponCode || null,
      shippingFee: Number(payload.shippingFee || 0),
      totalAmount: Number(payload.totalAmount ?? payload.grandTotal ?? 0),
      paymentMethod,
      paymentStatus,
      orderStatus: 'Confirmed',
      trackingNumber: `DELIV-${Math.floor(10000 + Math.random() * 89990)}`,
      telegramNotified: true,
      items,
      timeline,
      createdAt: nowIso,
    });

    // Reduce product stock in Firestore
    for (const item of items) {
      const productId = item.productId || item.id;
      const qty = Number(item.quantity ?? item.qty ?? 1);
      if (productId && qty > 0) {
        const prod = await store.get('products', productId);
        if (prod && Number(prod.stock || 0) >= qty) {
          await store.update('products', productId, { stock: Number(prod.stock) - qty });
        }
      }
    }

    await telegramService.dispatchOrderAlert(order, 'NEW_ORDER');
    orderEvents.emit('order:updated', { type: 'created', order });
    return order;
  },

  async updateStatus(id, { status, note, paymentStatus }) {
    const existing = await orderRepository.findById(id);
    if (!existing) return null;

    const nextOrderStatus = status || existing.orderStatus;
    const nextPaymentStatus = paymentStatus || existing.paymentStatus;
    const timeline = [
      ...(Array.isArray(existing.timeline) ? existing.timeline : []),
      {
        time: new Date().toISOString(),
        status: nextOrderStatus,
        note: note || `ស្ថានភាពត្រូវបានផ្លាស់ប្តូរទៅជា ${nextOrderStatus}`,
      },
    ];

    const updated = await orderRepository.updateStatus(id, {
      orderStatus: nextOrderStatus,
      paymentStatus: nextPaymentStatus,
      timeline,
    });

    await telegramService.dispatchOrderAlert(updated, 'STATUS_UPDATE');
    orderEvents.emit('order:updated', { type: 'updated', order: updated });
    return updated;
  },

  async delete(id) {
    const existing = await orderRepository.findById(id);
    const deleted = await orderRepository.delete(id);
    if (deleted && existing) {
      orderEvents.emit('order:updated', { type: 'deleted', order: existing });
    }
    return deleted;
  },

  clearAll() {
    return orderRepository.clearAll();
  },
};
