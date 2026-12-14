import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_BRANDS,
  MOCK_PRODUCTS,
  MOCK_COUPONS,
  MOCK_REVIEWS,
  MOCK_ORDERS
} from './src/data/mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read frontend/.env if it exists
function loadEnvFile(envPath) {
  const vars = {};
  if (!fs.existsSync(envPath)) return vars;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const value = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    vars[key] = value;
  }
  return vars;
}

const env = loadEnvFile(path.join(__dirname, '.env'));

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || 'AIzaSyCZVRXtstCzpWpjrTYqexHkjH1fN01nQas',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || process.env.VITE_FIREBASE_AUTH_DOMAIN || 'stepup-shoes-store-2bd6b.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'stepup-shoes-store-2bd6b',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || process.env.VITE_FIREBASE_STORAGE_BUCKET || 'stepup-shoes-store-2bd6b.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '973276165210',
  appId: env.VITE_FIREBASE_APP_ID || process.env.VITE_FIREBASE_APP_ID || '1:973276165210:web:0a61fb1937f4c242321463',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || process.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-HCQVXWKMTN'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function seedAll() {
  console.log(`Seeding Cloud Firestore project: ${firebaseConfig.projectId}`);

  // 1. Seed Products (12 shoes)
  for (const product of MOCK_PRODUCTS) {
    await setDoc(doc(db, 'products', product.id), product, { merge: true });
  }
  console.log(`Seeded ${MOCK_PRODUCTS.length} products.`);

  // Also ensure the existing user-added product shows up on Home
  const existingUserProdRef = doc(db, 'products', 'prod-1797064995537');
  const existingSnap = await getDoc(existingUserProdRef);
  if (existingSnap.exists()) {
    await setDoc(existingUserProdRef, {
      isFeatured: true,
      isNewArrival: true,
      badge: 'New',
      rating: 4.8,
      reviewCount: 6,
      gender: 'Unisex',
      discountPercent: 19,
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=1000&q=85'
      ]
    }, { merge: true });
    console.log('Updated existing product prod-1797064995537 with featured/new flags.');
  }

  // 2. Seed Categories (5)
  for (const cat of DEFAULT_CATEGORIES) {
    await setDoc(doc(db, 'categories', cat.id), cat, { merge: true });
  }
  console.log(`Seeded ${DEFAULT_CATEGORIES.length} categories.`);

  // 3. Seed Brands (6)
  for (const brand of DEFAULT_BRANDS) {
    await setDoc(doc(db, 'brands', brand.id), brand, { merge: true });
  }
  console.log(`Seeded ${DEFAULT_BRANDS.length} brands.`);

  // 4. Seed Coupons (3)
  for (const coupon of MOCK_COUPONS) {
    await setDoc(doc(db, 'coupons', coupon.code), coupon, { merge: true });
  }
  console.log(`Seeded ${MOCK_COUPONS.length} coupons.`);

  // 5. Seed Reviews (5)
  for (const rev of MOCK_REVIEWS) {
    await setDoc(doc(db, 'reviews', rev.id), rev, { merge: true });
  }
  console.log(`Seeded ${MOCK_REVIEWS.length} reviews.`);

  // 6. Seed Sample Orders (3)
  for (const order of MOCK_ORDERS) {
    await setDoc(doc(db, 'orders', order.id), order, { merge: true });
  }
  console.log(`Seeded ${MOCK_ORDERS.length} sample orders.`);

  console.log('All mock data successfully seeded to Cloud Firestore!');
  process.exit(0);
}

seedAll().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});

