import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

export async function validateCoupon(code, subtotal) {
  return httpClient.post(ENDPOINTS.COUPONS_VALIDATE, { code, subtotal }, { auth: false });
}

export async function fetchCoupons() {
  return httpClient.get(ENDPOINTS.ADMIN_COUPONS);
}

export async function createCoupon(couponData) {
  return httpClient.post(ENDPOINTS.ADMIN_COUPONS, couponData);
}
