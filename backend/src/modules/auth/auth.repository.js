import { store } from '../../config/firestore.js';

export const authRepository = {
  async findByEmail(email) {
    const target = email.toLowerCase().trim();
    const users = await store.list('users');
    return users.find((u) => String(u.email || '').toLowerCase() === target) || null;
  },

  findById(id) {
    return store.get('users', id);
  },

  async create({ name, email, role = 'customer', passwordHash = '', photoURL = null, provider = 'email' }) {
    const id = `usr-${Date.now()}`;
    return store.set('users', id, {
      name,
      email: email.toLowerCase().trim(),
      role,
      passwordHash,
      photoURL,
      provider,
      createdAt: new Date().toISOString(),
    });
  },
};
