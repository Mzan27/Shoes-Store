export const ENDPOINTS = {
  // Health
  HEALTH: '/health',

  // Auth
  AUTH_REGISTER: '/auth/register',
  AUTH_LOGIN: '/auth/login',
  AUTH_GOOGLE: '/auth/google',
  AUTH_ME: '/auth/me',
  AUTH_LOGOUT: '/auth/logout',

  // Catalog (Public)
  PRODUCTS: '/products',
  PRODUCT_DETAIL: (id) => `/products/${encodeURIComponent(id)}`,
  CATEGORIES: '/categories',
  BRANDS: '/brands',

  // Orders (Customer)
  ORDERS: '/orders',
  ORDER_TRACK: (query) => `/orders/track/${encodeURIComponent(query)}`,
  ORDER_TRACK_STREAM: (query) => `/orders/track/${encodeURIComponent(query)}/stream`,

  // Coupons & Reviews & Payments (Public / Customer)
  COUPONS_VALIDATE: '/coupons/validate',
  REVIEWS: '/reviews',
  VERIFY_KHQR: '/payments/verify-khqr',
  SETTINGS_PUBLIC: '/settings/public',

  // Admin Protected
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_PRODUCT: (id) => `/admin/products/${encodeURIComponent(id)}`,
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ORDER: (id) => `/admin/orders/${encodeURIComponent(id)}`,
  ADMIN_ORDER_STATUS: (id) => `/admin/orders/${encodeURIComponent(id)}/status`,
  ADMIN_COUPONS: '/admin/coupons',
  ADMIN_REVIEWS: '/admin/reviews',
  ADMIN_REVIEW: (id) => `/admin/reviews/${encodeURIComponent(id)}`,
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_TELEGRAM_LOGS: '/admin/telegram/logs',
  ADMIN_TELEGRAM_LOG: (id) => `/admin/telegram/logs/${encodeURIComponent(id)}`,
  ADMIN_TELEGRAM_TEST: '/admin/telegram/test',
  ADMIN_DB_STATUS: '/admin/database/status',
  ADMIN_DB_TEST: '/admin/database/test-connect',
  ADMIN_UPLOAD_IMAGE: '/admin/uploads/product-image',
};
