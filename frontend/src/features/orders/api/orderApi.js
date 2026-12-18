import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

export async function createOrder(orderData) {
  return httpClient.post(ENDPOINTS.ORDERS, orderData);
}

export async function trackOrder(queryStr) {
  return httpClient.get(ENDPOINTS.ORDER_TRACK(queryStr), null, { auth: false });
}

export async function fetchAdminOrders(status = 'all', search = '') {
  return httpClient.get(ENDPOINTS.ADMIN_ORDERS, { status, search });
}

export async function updateOrderStatus(orderId, status, note = '', paymentStatus = null) {
  return httpClient.put(ENDPOINTS.ADMIN_ORDER_STATUS(orderId), {
    status,
    note,
    paymentStatus,
  });
}

export async function deleteOrder(orderId) {
  return httpClient.delete(ENDPOINTS.ADMIN_ORDER(orderId));
}

export async function clearAllOrders() {
  return httpClient.delete(ENDPOINTS.ADMIN_ORDERS);
}

export async function verifyKHQR(amount, orderId = null) {
  return httpClient.post(ENDPOINTS.VERIFY_KHQR, { amount, orderId, currency: 'USD' }, { auth: false });
}
