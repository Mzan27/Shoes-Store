import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

const OFFLINE_COUPONS_KEY = 'stepup_offline_coupons';
const DEFAULT_OFFLINE_COUPONS = [
  { id: 'c-1', code: 'STEPUP10', discountType: 'percentage', discountValue: 10, minSpend: 30, description: 'បញ្ចុះតម្លៃ 10% លើការទិញចាប់ពី $30 ឡើងទៅ', active: true },
  { id: 'c-2', code: 'WELCOME20', discountType: 'fixed', discountValue: 20, minSpend: 80, description: 'បញ្ចុះតម្លៃ $20 លើការទិញចាប់ពី $80 ឡើងទៅ', active: true },
  { id: 'c-3', code: 'FREESHIP', discountType: 'shipping', discountValue: 2, minSpend: 0, description: 'ដឹកជញ្ជូនឥតគិតថ្លៃទូទាំងប្រទេសកម្ពុជា', active: true },
];

function getOfflineCoupons() {
  try {
    const raw = localStorage.getItem(OFFLINE_COUPONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_OFFLINE_COUPONS;
}

export async function validateCoupon(code, subtotal) {
  const res = await httpClient.post(ENDPOINTS.COUPONS_VALIDATE, { code, subtotal }, { auth: false });
  if (res.networkError) {
    const normalized = String(code || '').trim().toUpperCase();
    const found = getOfflineCoupons().find((c) => c.code === normalized && c.active !== false);
    if (!found) {
      return { success: false, message: 'កូដប្រូម៉ូសិនមិនត្រឹមត្រូវ ឬផុតកំណត់' };
    }
    const sub = Number(subtotal || 0);
    if (sub < Number(found.minSpend || 0)) {
      return { success: false, message: `ត្រូវចំណាយយ៉ាងតិច $${found.minSpend} ដើម្បីប្រើកូដនេះ` };
    }
    const discountAmount =
      found.discountType === 'percentage'
        ? Math.round(sub * (Number(found.discountValue) / 100) * 100) / 100
        : Number(found.discountValue || 0);
    return {
      success: true,
      data: { ...found, discountAmount },
      offlineFallback: true,
    };
  }
  return res;
}

export async function fetchCoupons() {
  const res = await httpClient.get(ENDPOINTS.ADMIN_COUPONS);
  if (res.networkError) {
    return { success: true, data: getOfflineCoupons(), offlineFallback: true };
  }
  return res;
}

export async function createCoupon(couponData) {
  const res = await httpClient.post(ENDPOINTS.ADMIN_COUPONS, couponData);
  if (res.networkError) {
    const list = getOfflineCoupons();
    const created = {
      ...couponData,
      id: `c-${Date.now()}`,
      code: String(couponData.code || '').trim().toUpperCase(),
      active: couponData.active !== false,
    };
    try {
      localStorage.setItem(OFFLINE_COUPONS_KEY, JSON.stringify([created, ...list]));
    } catch {
      // ignore
    }
    return { success: true, data: created, offlineFallback: true };
  }
  return res;
}
