import { httpClient } from '../../../shared/api/httpClient';
import { ENDPOINTS } from '../../../shared/api/endpoints';

export async function fetchProducts(params = {}) {
  return httpClient.get(ENDPOINTS.PRODUCTS, params, { auth: false });
}

export async function fetchProductById(id) {
  return httpClient.get(ENDPOINTS.PRODUCT_DETAIL(id), null, { auth: false });
}

export async function createProduct(productData) {
  return httpClient.post(ENDPOINTS.ADMIN_PRODUCTS, productData);
}

export async function updateProduct(id, productData) {
  return httpClient.put(ENDPOINTS.ADMIN_PRODUCT(id), productData);
}

export async function deleteProduct(id) {
  return httpClient.delete(ENDPOINTS.ADMIN_PRODUCT(id));
}

export async function fetchCategories() {
  return httpClient.get(ENDPOINTS.CATEGORIES, null, { auth: false });
}

export async function fetchBrands() {
  return httpClient.get(ENDPOINTS.BRANDS, null, { auth: false });
}
