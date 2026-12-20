import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';
import {
  MOCK_PRODUCTS,
  DEFAULT_CATEGORIES,
  DEFAULT_BRANDS,
} from '../../../data/mockData';

const OFFLINE_PRODUCTS_KEY = 'stepup_offline_products';

function getOfflineProducts() {
  try {
    const raw = localStorage.getItem(OFFLINE_PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return MOCK_PRODUCTS;
}

function saveOfflineProducts(products) {
  try {
    localStorage.setItem(OFFLINE_PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    // ignore storage errors
  }
}

function filterOfflineProducts(params = {}) {
  let list = [...getOfflineProducts()];
  const { category, brand, size, search, featured, newArrival, sort } = params;

  if (category && category !== 'all') {
    if (category === 'sale') {
      list = list.filter((p) => Number(p.discountPercent) > 0 || p.category === 'sale');
    } else {
      list = list.filter((p) => p.category === category);
    }
  }

  if (brand && brand !== 'all') {
    list = list.filter((p) => p.brand === brand);
  }

  if (size) {
    const numSize = Number(size);
    list = list.filter((p) => Array.isArray(p.sizes) && p.sizes.includes(numSize));
  }

  if (featured !== undefined) {
    list = list.filter((p) => Boolean(p.isFeatured) === Boolean(featured));
  }

  if (newArrival !== undefined) {
    list = list.filter((p) => Boolean(p.isNewArrival) === Boolean(newArrival));
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(
      (p) =>
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.khmerName || '').toLowerCase().includes(q) ||
        String(p.brand || '').toLowerCase().includes(q)
    );
  }

  if (sort === 'price-asc') {
    list.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sort === 'price-desc') {
    list.sort((a, b) => Number(b.price) - Number(a.price));
  } else if (sort === 'rating') {
    list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  } else if (sort === 'newest') {
    list.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
  }

  return list;
}

export async function fetchProducts(params = {}) {
  const res = await httpClient.get(ENDPOINTS.PRODUCTS, params, { auth: false });
  if (res.networkError) {
    return { success: true, data: filterOfflineProducts(params), offlineFallback: true };
  }
  return res;
}

export async function fetchProductById(id) {
  const res = await httpClient.get(ENDPOINTS.PRODUCT_DETAIL(id), null, { auth: false });
  if (res.networkError) {
    const found = getOfflineProducts().find((p) => p.id === id);
    return found
      ? { success: true, data: found, offlineFallback: true }
      : { success: false, status: 404, message: 'Product not found' };
  }
  return res;
}

export async function createProduct(productData) {
  const res = await httpClient.post(ENDPOINTS.ADMIN_PRODUCTS, productData);
  if (res.networkError) {
    const list = getOfflineProducts();
    const created = {
      ...productData,
      id: productData.id || `prod-${Date.now()}`,
      rating: productData.rating || 4.8,
      reviewCount: productData.reviewCount || 0,
    };
    saveOfflineProducts([created, ...list]);
    return { success: true, data: created, offlineFallback: true };
  }
  return res;
}

export async function updateProduct(id, productData) {
  const res = await httpClient.put(ENDPOINTS.ADMIN_PRODUCT(id), productData);
  if (res.networkError) {
    const list = getOfflineProducts();
    let updated = null;
    const next = list.map((p) => {
      if (p.id === id) {
        updated = { ...p, ...productData, id };
        return updated;
      }
      return p;
    });
    saveOfflineProducts(next);
    return updated
      ? { success: true, data: updated, offlineFallback: true }
      : { success: false, status: 404, message: 'Product not found' };
  }
  return res;
}

export async function deleteProduct(id) {
  const res = await httpClient.delete(ENDPOINTS.ADMIN_PRODUCT(id));
  if (res.networkError) {
    const next = getOfflineProducts().filter((p) => p.id !== id);
    saveOfflineProducts(next);
    return { success: true, offlineFallback: true };
  }
  return res;
}

export async function fetchCategories() {
  const res = await httpClient.get(ENDPOINTS.CATEGORIES, null, { auth: false });
  if (res.networkError) {
    return { success: true, data: DEFAULT_CATEGORIES, offlineFallback: true };
  }
  return res;
}

export async function fetchBrands() {
  const res = await httpClient.get(ENDPOINTS.BRANDS, null, { auth: false });
  if (res.networkError) {
    return { success: true, data: DEFAULT_BRANDS, offlineFallback: true };
  }
  return res;
}
