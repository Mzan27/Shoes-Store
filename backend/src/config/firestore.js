import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { env } from './env.js';
import {
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_DEMO_ORDERS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');
const localStoreFile = path.resolve(backendRoot, 'data/local_store.json');

class FirestoreStore {
  constructor() {
    this.mode = null; // 'firestore' | 'memory'
    this.firestore = null;
    this.memory = new Map();
    this.persistLocal = false;
    this.lastError = null;
    this.initialized = false;
  }

  _loadLocalSnapshot() {
    if (!this.persistLocal || !fs.existsSync(localStoreFile)) return;
    try {
      const parsed = JSON.parse(fs.readFileSync(localStoreFile, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        for (const [colName, docsObj] of Object.entries(parsed)) {
          if (docsObj && typeof docsObj === 'object') {
            this.memory.set(colName, new Map(Object.entries(docsObj)));
          }
        }
      }
    } catch {
      // ignore corrupted snapshot
    }
  }

  _saveLocalSnapshot() {
    if (!this.persistLocal) return;
    try {
      fs.mkdirSync(path.dirname(localStoreFile), { recursive: true });
      const serializable = {};
      for (const [colName, colMap] of this.memory.entries()) {
        serializable[colName] = Object.fromEntries(colMap.entries());
      }
      fs.writeFileSync(localStoreFile, JSON.stringify(serializable, null, 2), 'utf8');
    } catch {
      // ignore disk write errors
    }
  }

  _colMap(name) {
    if (!this.memory.has(name)) {
      this.memory.set(name, new Map());
    }
    return this.memory.get(name);
  }

  async init({ forceMemory = false } = {}) {
    if (this.initialized) return this;

    if (!forceMemory) {
      try {
        const credentialObj = this._loadServiceAccount();
        if (credentialObj) {
          const { initializeApp, cert, getApps } = await import('firebase-admin/app');
          const { getFirestore } = await import('firebase-admin/firestore');

          const app = getApps().length
            ? getApps()[0]
            : initializeApp({
                credential: cert(credentialObj),
                projectId: credentialObj.project_id || env.firebaseProjectId,
              });

          const fsDb = getFirestore(app);
          // Quick connectivity probe
          await fsDb.collection('settings').limit(1).get();

          this.firestore = fsDb;
          this.mode = 'firestore';
          this.lastError = null;
        } else {
          this.lastError = 'Firebase Service Account not configured yet (running in local memory fallback mode)';
        }
      } catch (err) {
        this.lastError = err?.message || 'Firebase Admin SDK initialization failed';
      }
    }

    if (!this.mode) {
      this.mode = 'memory';
      this.persistLocal = !forceMemory;
      this._loadLocalSnapshot();
    } else {
      this.persistLocal = false;
    }

    await this.seedIfEmpty();
    this.initialized = true;
    return this;
  }

  _loadServiceAccount() {
    // 1. Inline env variables (recommended for Hosting: Railway/Render/Fly.io)
    if (env.firebaseClientEmail && env.firebasePrivateKey) {
      return {
        project_id: env.firebaseProjectId,
        client_email: env.firebaseClientEmail,
        private_key: env.firebasePrivateKey,
      };
    }

    // 2. Local JSON file path
    const candidatePaths = [
      env.firebaseServiceAccountPath
        ? path.resolve(backendRoot, env.firebaseServiceAccountPath)
        : null,
      path.resolve(backendRoot, 'service-account.json'),
      process.env.GOOGLE_APPLICATION_CREDENTIALS || null,
    ].filter(Boolean);

    for (const filePath of candidatePaths) {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(raw);
      }
    }

    return null;
  }

  async list(collectionName) {
    if (this.mode === 'firestore') {
      const snap = await this.firestore.collection(collectionName).get();
      return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    return Array.from(this._colMap(collectionName).entries()).map(([id, data]) => ({
      id,
      ...structuredClone(data),
    }));
  }

  async get(collectionName, id) {
    const key = String(id);
    if (this.mode === 'firestore') {
      const doc = await this.firestore.collection(collectionName).doc(key).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    }
    const found = this._colMap(collectionName).get(key);
    return found ? { id: key, ...structuredClone(found) } : null;
  }

  async set(collectionName, id, data) {
    const key = String(id);
    const payload = { ...data };
    delete payload.id;

    if (this.mode === 'firestore') {
      await this.firestore.collection(collectionName).doc(key).set(payload);
      return { id: key, ...payload };
    }
    this._colMap(collectionName).set(key, structuredClone(payload));
    this._saveLocalSnapshot();
    return { id: key, ...payload };
  }

  async update(collectionName, id, partialData) {
    const key = String(id);
    const existing = await this.get(collectionName, key);
    if (!existing) return null;

    const payload = { ...partialData };
    delete payload.id;

    if (this.mode === 'firestore') {
      await this.firestore.collection(collectionName).doc(key).set(payload, { merge: true });
      return this.get(collectionName, key);
    }
    const merged = { ...existing, ...payload };
    delete merged.id;
    this._colMap(collectionName).set(key, structuredClone(merged));
    this._saveLocalSnapshot();
    return { id: key, ...merged };
  }

  async remove(collectionName, id) {
    const key = String(id);
    const existing = await this.get(collectionName, key);
    if (!existing) return false;

    if (this.mode === 'firestore') {
      await this.firestore.collection(collectionName).doc(key).delete();
      return true;
    }
    const deleted = this._colMap(collectionName).delete(key);
    if (deleted) this._saveLocalSnapshot();
    return deleted;
  }

  async clear(collectionName) {
    if (this.mode === 'firestore') {
      const snap = await this.firestore.collection(collectionName).get();
      const batch = this.firestore.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      return;
    }
    this._colMap(collectionName).clear();
    this._saveLocalSnapshot();
  }

  async seedIfEmpty() {
    // 1. Default Admin & Customer Users
    const users = await this.list('users');
    if (!users.some((u) => u.email === 'admin@stepupshoes.com')) {
      const adminHash = await bcrypt.hash('admin123456', 10);
      await this.set('users', 'usr-admin', {
        name: 'StepUp Admin',
        email: 'admin@stepupshoes.com',
        role: 'admin',
        passwordHash: adminHash,
        createdAt: new Date().toISOString(),
      });
    }
    if (!users.some((u) => u.email === 'customer@stepupshoes.com')) {
      const customerHash = await bcrypt.hash('customer123', 10);
      await this.set('users', 'usr-customer', {
        name: 'Demo Customer',
        email: 'customer@stepupshoes.com',
        role: 'customer',
        passwordHash: customerHash,
        createdAt: new Date().toISOString(),
      });
    }

    // 2. Categories
    if ((await this.list('categories')).length === 0) {
      for (const c of SEED_CATEGORIES) {
        await this.set('categories', c.id, {
          name: c.name,
          khmerName: c.khmer_name,
          icon: c.icon,
          description: c.description,
        });
      }
    }

    // 3. Brands
    if ((await this.list('brands')).length === 0) {
      for (const b of SEED_BRANDS) {
        await this.set('brands', b.id, { name: b.name, logo: b.logo });
      }
    }

    // 4. Coupons
    if ((await this.list('coupons')).length === 0) {
      for (const cp of SEED_COUPONS) {
        await this.set('coupons', cp.code, {
          code: cp.code,
          discountType: cp.discount_type,
          discountValue: Number(cp.discount_value),
          minSpend: Number(cp.min_spend),
          description: cp.description,
          active: Boolean(cp.active),
        });
      }
    }

    // 5. Products
    if ((await this.list('products')).length === 0) {
      for (const p of SEED_PRODUCTS) {
        await this.set('products', p.id, {
          name: p.name,
          khmerName: p.khmer_name,
          brand: p.brand,
          category: p.category,
          price: Number(p.price),
          originalPrice: Number(p.original_price ?? p.price),
          discountPercent: Number(p.discount_percent || 0),
          rating: Number(p.rating || 5.0),
          reviewCount: Number(p.review_count || 0),
          stock: Number(p.stock || 10),
          isFeatured: Boolean(p.is_featured),
          isNewArrival: Boolean(p.is_new_arrival),
          badge: p.badge || null,
          sizes: p.sizes || [],
          colors: p.colors || [],
          material: p.material || '',
          gender: p.gender || 'Unisex',
          description: p.description || '',
          images: p.images || [],
          createdAt: new Date().toISOString(),
        });
      }
    }

    // 6. Store Settings
    const existingSettings = await this.get('settings', 'store');
    if (!existingSettings) {
      await this.set('settings', 'store', { ...SEED_SETTINGS });
    }

    // 7. Demo Orders (for immediate sample tracking)
    if ((await this.list('orders')).length === 0) {
      for (const ord of SEED_DEMO_ORDERS) {
        await this.set('orders', ord.id, ord);
      }
    }
  }

  async healthCheck() {
    try {
      if (this.mode === 'firestore') {
        await this.firestore.collection('settings').limit(1).get();
      }
      return {
        connected: true,
        driver: this.mode === 'firestore' ? 'firebase-firestore' : 'memory-fallback',
        projectId: env.firebaseProjectId,
      };
    } catch (err) {
      return {
        connected: false,
        driver: this.mode,
        projectId: env.firebaseProjectId,
        error: err?.message,
      };
    }
  }

  getStatus() {
    return {
      driver: this.mode === 'firestore' ? 'Firebase Cloud Firestore (Admin SDK)' : 'In-Memory Dev Fallback',
      connected: this.mode === 'firestore',
      initialized: this.initialized,
      projectId: env.firebaseProjectId,
      host: this.mode === 'firestore' ? 'firestore.googleapis.com' : 'local-memory',
      database: `(default) / ${env.firebaseProjectId}`,
      lastError: this.lastError,
      tablesInitialized: this.initialized,
    };
  }

  async close() {
    this.memory.clear();
    this.initialized = false;
    this.mode = null;
  }
}

export const store = new FirestoreStore();
