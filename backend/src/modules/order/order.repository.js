import { store } from '../../config/firestore.js';

export const orderRepository = {
  async list(status = 'all', search = '') {
    let items = await store.list('orders');

    if (status && status !== 'all') {
      const target = String(status).toLowerCase();
      items = items.filter((o) => String(o.orderStatus || '').toLowerCase() === target);
    }

    if (search && String(search).trim()) {
      const q = String(search).toLowerCase().trim();
      items = items.filter(
        (o) =>
          String(o.id || '').toLowerCase().includes(q) ||
          String(o.customerName || '').toLowerCase().includes(q) ||
          String(o.customerPhone || '').includes(q)
      );
    }

    return items.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  findById(id) {
    return store.get('orders', id);
  },

  async trackAll(query) {
    const q = String(query || '').trim().toLowerCase();
    const cleanQ = q.replace(/#/g, '');
    const cleanPhone = cleanQ.replace(/\s+/g, '');
    if (!cleanQ) return [];

    const all = await store.list('orders');
    const matches = all.filter((o) => {
      const idLow = String(o.id || '').toLowerCase();
      const idClean = idLow.replace(/#/g, '');
      const trackingClean = String(o.trackingNumber || '').toLowerCase().replace(/#/g, '');
      const phoneClean = String(o.customerPhone || '').replace(/\s+/g, '').toLowerCase();
      return (
        idLow === q ||
        idClean === cleanQ ||
        (trackingClean && trackingClean === cleanQ) ||
        (cleanPhone.length >= 6 && phoneClean === cleanPhone)
      );
    });

    matches.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    return matches;
  },

  async track(query) {
    const matches = await this.trackAll(query);
    return matches[0] || null;
  },

  create(order) {
    return store.set('orders', order.id, order);
  },

  updateStatus(id, { orderStatus, paymentStatus, timeline }) {
    return store.update('orders', id, { orderStatus, paymentStatus, timeline });
  },

  delete(id) {
    return store.remove('orders', id);
  },

  clearAll() {
    return store.clear('orders');
  },
};
