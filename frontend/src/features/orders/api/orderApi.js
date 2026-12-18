import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

const OFFLINE_ORDERS_KEY = 'stepup_offline_orders';

function getOfflineOrders() {
  try {
    const raw = localStorage.getItem(OFFLINE_ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveOfflineOrders(orders) {
  try {
    localStorage.setItem(OFFLINE_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore
  }
}

export async function createOrder(orderData) {
  const res = await httpClient.post(ENDPOINTS.ORDERS, orderData);
  if (res.networkError) {
    const now = new Date();
    const dateCode = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const created = {
      ...orderData,
      id: `ord-${Date.now()}`,
      orderCode: orderData.orderCode || `#ORD-${dateCode}-${rand}`,
      status: orderData.status || 'pending',
      paymentStatus: orderData.paymentStatus || (orderData.paymentMethod === 'khqr' ? 'paid' : 'unpaid'),
      createdAt: now.toISOString(),
    };
    saveOfflineOrders([created, ...getOfflineOrders()]);
    return { success: true, data: created, offlineFallback: true };
  }
  return res;
}

export async function trackOrder(queryStr) {
  const res = await httpClient.get(ENDPOINTS.ORDER_TRACK(queryStr), null, { auth: false });
  if (res.networkError) {
    const q = String(queryStr || '').trim().toLowerCase();
    const matches = getOfflineOrders().filter(
      (o) =>
        String(o.orderCode || '').toLowerCase().includes(q) ||
        String(o.customerPhone || o.phone || '').toLowerCase().includes(q)
    );
    return { success: true, data: matches, offlineFallback: true };
  }
  return res;
}

export async function fetchAdminOrders(status = 'all', search = '') {
  const res = await httpClient.get(ENDPOINTS.ADMIN_ORDERS, { status, search });
  if (res.networkError) {
    let list = getOfflineOrders();
    if (status && status !== 'all') {
      list = list.filter((o) => o.status === status);
    }
    if (search) {
      const q = String(search).trim().toLowerCase();
      list = list.filter(
        (o) =>
          String(o.orderCode || '').toLowerCase().includes(q) ||
          String(o.customerName || '').toLowerCase().includes(q) ||
          String(o.customerPhone || o.phone || '').toLowerCase().includes(q)
      );
    }
    return { success: true, data: list, offlineFallback: true };
  }
  return res;
}

export async function updateOrderStatus(orderId, status, note = '', paymentStatus = null) {
  const res = await httpClient.put(ENDPOINTS.ADMIN_ORDER_STATUS(orderId), {
    status,
    note,
    paymentStatus,
  });
  if (res.networkError) {
    let updated = null;
    const next = getOfflineOrders().map((o) => {
      if (o.id === orderId || o.orderCode === orderId) {
        updated = {
          ...o,
          status: status || o.status,
          paymentStatus: paymentStatus || o.paymentStatus,
          statusNote: note || o.statusNote,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      }
      return o;
    });
    saveOfflineOrders(next);
    return updated
      ? { success: true, data: updated, offlineFallback: true }
      : { success: false, status: 404, message: 'Order not found' };
  }
  return res;
}

export async function deleteOrder(orderId) {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_ORDER(orderId));
  if (res.networkError) {
    saveOfflineOrders(getOfflineOrders().filter((o) => o.id !== orderId && o.orderCode !== orderId));
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function clearAllOrders() {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_ORDERS);
  if (res.networkError) {
    saveOfflineOrders([]);
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function verifyKHQR(amount, orderId = null) {
  const res = await httpClient.post(ENDPOINTS.VERIFY_KHQR, { amount, orderId, currency: 'USD' }, { auth: false });
  if (res.networkError) {
    return {
      success: true,
      data: { verified: true, amount, orderId, currency: 'USD', verifiedAt: new Date().toISOString() },
      offlineFallback: true,
    };
  }
  return res;
}
