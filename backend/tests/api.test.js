import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/config/firestore.js';
import { createApp } from '../src/app.js';

let server;
let baseUrl;
let adminToken = '';
let customerToken = '';
let createdProductId = '';
let createdOrderId = '';

async function request(path, { method = 'GET', body = null, token = '' } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

describe('StepUp Shoes Store — Node.js + Firebase Firestore API (/api/v1)', () => {
  before(async () => {
    await store.init({ forceMemory: true });
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await store.close();
  });

  it('GET /health returns healthy status with Firebase project ID', async () => {
    const { status, json } = await request('/health');
    assert.equal(status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.status, 'healthy');
    assert.equal(json.data.projectId, 'stepup-shoes-store-2bd6b');
  });

  it('GET /products, /categories, /brands return seeded catalog', async () => {
    const prod = await request('/products');
    assert.equal(prod.status, 200);
    assert.equal(prod.json.success, true);
    assert.ok(prod.json.data.length >= 6);

    const cats = await request('/categories');
    assert.equal(cats.status, 200);
    assert.ok(cats.json.data.length >= 4);

    const brands = await request('/brands');
    assert.equal(brands.status, 200);
    assert.ok(brands.json.data.length >= 5);
  });

  it('POST /auth/login authenticates Admin and Customer accounts', async () => {
    const adminRes = await request('/auth/login', {
      method: 'POST',
      body: { email: 'admin@stepupshoes.com', password: 'admin123456' },
    });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.json.data.user.isAdmin, true);
    adminToken = adminRes.json.data.token;

    const custRes = await request('/auth/login', {
      method: 'POST',
      body: { email: 'customer@stepupshoes.com', password: 'customer123' },
    });
    assert.equal(custRes.status, 200);
    assert.equal(custRes.json.data.user.isAdmin, false);
    customerToken = custRes.json.data.token;

    const badGoogle = await request('/auth/google', {
      method: 'POST',
      body: { idToken: 'invalid-google-token-123456' },
    });
    assert.equal(badGoogle.status, 401);
  });

  it('Admin routes reject unauthenticated (401) and non-admin (403) requests', async () => {
    const unauth = await request('/admin/dashboard');
    assert.equal(unauth.status, 401);

    const forbidden = await request('/admin/dashboard', { token: customerToken });
    assert.equal(forbidden.status, 403);

    const allowed = await request('/admin/dashboard', { token: adminToken });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.json.success, true);
    assert.ok(allowed.json.data.metrics.totalProducts >= 6);
  });

  it('Admin can create, update, and delete a product', async () => {
    const created = await request('/admin/products', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Test Runner Pro',
        khmerName: 'ស្បែកជើងសាកល្បង',
        brand: 'Nike',
        category: 'sneakers',
        price: 99.5,
        stock: 12,
        sizes: [40, 41, 42],
      },
    });
    assert.equal(created.status, 201);
    createdProductId = created.json.data.id;
    assert.ok(createdProductId);

    const updated = await request(`/admin/products/${createdProductId}`, {
      method: 'PUT',
      token: adminToken,
      body: { price: 89.0, stock: 20 },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.json.data.price, 89);

    const deleted = await request(`/admin/products/${createdProductId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(deleted.status, 200);
  });

  it('POST /coupons/validate validates STEPUP10 correctly', async () => {
    const res = await request('/coupons/validate', {
      method: 'POST',
      body: { code: 'STEPUP10', subtotal: 100 },
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.data.discount, 10);
  });

  it('Customer can place an order, track it, and Admin can update status', async () => {
    const orderRes = await request('/orders', {
      method: 'POST',
      body: {
        customerName: 'Sok Dara',
        customerPhone: '012345678',
        province: 'Phnom Penh',
        district: 'Chamkarmon',
        streetAddress: 'St 271',
        subtotal: 135,
        totalAmount: 135,
        paymentMethod: 'KHQR',
        items: [{ productId: 'prod-1', name: 'Nike Air VaporMax', size: 42, quantity: 1, price: 135 }],
      },
    });
    assert.equal(orderRes.status, 201);
    createdOrderId = orderRes.json.data.id;
    assert.ok(createdOrderId.startsWith('STEP-'));

    const trackRes = await request(`/orders/track/${createdOrderId}`);
    assert.equal(trackRes.status, 200);
    assert.equal(trackRes.json.data.id, createdOrderId);

    const statusRes = await request(`/admin/orders/${createdOrderId}/status`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'Shipped', note: 'កំពុងដឹកជញ្ជូន' },
    });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.json.data.orderStatus, 'Shipped');
  });

  it('GET /orders/track/:query/stream pushes real-time SSE updates when order status changes', async () => {
    const controller = new AbortController();
    const res = await fetch(`${baseUrl}/orders/track/${createdOrderId}/stream`, {
      signal: controller.signal,
    });
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('content-type')?.includes('text/event-stream'));

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const readUntil = async (predicate) => {
      const deadline = Date.now() + 4000;
      while (Date.now() < deadline) {
        if (predicate(buffer)) return buffer;
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
      }
      return buffer;
    };

    await readUntil((txt) => txt.includes('event: snapshot') && txt.includes('Shipped'));

    const updateRes = await request(`/admin/orders/${createdOrderId}/status`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'Delivered', note: 'បានប្រគល់ជូនអតិថិជន' },
    });
    assert.equal(updateRes.status, 200);

    await readUntil((txt) => txt.includes('event: update') && txt.includes('Delivered'));
    assert.ok(buffer.includes('event: update'));
    assert.ok(buffer.includes('Delivered'));

    controller.abort();
    await reader.cancel().catch(() => {});
  });
});
