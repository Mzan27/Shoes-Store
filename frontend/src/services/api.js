/**
 * Unified Frontend API barrel — routes all calls to Laravel Backend REST API (/api/v1/*)
 * organized by feature modules under src/features/<feature>/api/
 */
export * from '../features/auth/api/authApi';
export * from '../features/catalog/api/catalogApi';
export * from '../features/catalog/api/reviewApi';
export * from '../features/cart/api/couponApi';
export * from '../features/orders/api/orderApi';
export * from '../features/admin/api/adminApi';
