const FIREBASE_PROJECT_ID =
  (import.meta.env.VITE_FIREBASE_PROJECT_ID || 'stepup-shoes-store-2bd6b').trim();

export const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;

export function encodeFirestoreValue(val) {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => encodeFirestoreValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    return {
      mapValue: {
        fields: encodeFirestoreFields(val),
      },
    };
  }
  return { stringValue: String(val) };
}

export function encodeFirestoreFields(obj = {}) {
  const fields = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined) {
      fields[key] = encodeFirestoreValue(value);
    }
  });
  return fields;
}

export function decodeFirestoreValue(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if ('nullValue' in raw) return null;
  if ('booleanValue' in raw) return Boolean(raw.booleanValue);
  if ('integerValue' in raw) return Number(raw.integerValue);
  if ('doubleValue' in raw) return Number(raw.doubleValue);
  if ('timestampValue' in raw) return raw.timestampValue;
  if ('stringValue' in raw) return raw.stringValue;
  if ('arrayValue' in raw) {
    const values = raw.arrayValue?.values;
    return Array.isArray(values) ? values.map((v) => decodeFirestoreValue(v)) : [];
  }
  if ('mapValue' in raw) {
    return decodeFirestoreFields(raw.mapValue?.fields || {});
  }
  return null;
}

export function decodeFirestoreFields(fields = {}) {
  const result = {};
  Object.entries(fields).forEach(([key, value]) => {
    result[key] = decodeFirestoreValue(value);
  });
  return result;
}

export function decodeFirestoreDoc(rawDoc) {
  if (!rawDoc || !rawDoc.fields) return null;
  const name = String(rawDoc.name || '');
  const docId = name ? name.split('/').pop() : '';
  return {
    id: docId,
    ...decodeFirestoreFields(rawDoc.fields),
    _createTime: rawDoc.createTime || null,
    _updateTime: rawDoc.updateTime || null,
  };
}

export async function firestoreListCollection(collection, pageSize = 100) {
  const res = await fetch(`${FIRESTORE_BASE_URL}/${collection}?pageSize=${pageSize}`);
  if (!res.ok) {
    throw new Error(`Firestore list failed (${res.status})`);
  }
  const data = await res.json();
  const docs = Array.isArray(data?.documents) ? data.documents : [];
  return docs.map((d) => decodeFirestoreDoc(d)).filter(Boolean);
}

export async function firestoreSetDoc(collection, docId, payload) {
  const url = `${FIRESTORE_BASE_URL}/${collection}/${encodeURIComponent(docId)}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: encodeFirestoreFields(payload) }),
  });
  if (!res.ok) {
    throw new Error(`Firestore write failed (${res.status})`);
  }
  const data = await res.json();
  return decodeFirestoreDoc(data) || { id: docId, ...payload };
}

export async function firestorePatchFields(collection, docId, payload) {
  const keys = Object.keys(payload);
  const mask = keys.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const url = `${FIRESTORE_BASE_URL}/${collection}/${encodeURIComponent(docId)}?${mask}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: encodeFirestoreFields(payload) }),
  });
  if (!res.ok) {
    throw new Error(`Firestore patch failed (${res.status})`);
  }
  const data = await res.json();
  return decodeFirestoreDoc(data) || { id: docId, ...payload };
}

export async function firestoreDeleteDoc(collection, docId) {
  const url = `${FIRESTORE_BASE_URL}/${collection}/${encodeURIComponent(docId)}`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Firestore delete failed (${res.status})`);
  }
  return true;
}
