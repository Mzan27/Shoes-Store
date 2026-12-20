import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { authRepository } from './auth.repository.js';

function formatUser(user) {
  return {
    id: user.id,
    uid: String(user.id),
    name: user.name,
    displayName: user.name,
    email: user.email,
    photoURL: user.photoURL || null,
    role: user.role || 'customer',
    isAdmin: (user.role || 'customer') === 'admin',
  };
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role || 'customer' },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

async function verifyGoogleProfile({ idToken, accessToken }) {
  if (idToken) {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.email) {
      return null;
    }
    const verified = data.email_verified === true || data.email_verified === 'true';
    if (!verified) return null;
    if (env.googleClientId && data.aud && data.aud !== env.googleClientId) {
      return null;
    }
    return {
      email: String(data.email).toLowerCase().trim(),
      name: String(data.name || data.email.split('@')[0]),
      photoURL: data.picture || null,
    };
  }

  if (accessToken) {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.email) {
      return null;
    }
    if (data.email_verified === false) return null;
    return {
      email: String(data.email).toLowerCase().trim(),
      name: String(data.name || data.email.split('@')[0]),
      photoURL: data.picture || null,
    };
  }

  return null;
}

export const authService = {
  async register({ name, email, password }) {
    const existing = await authRepository.findByEmail(email);
    if (existing) {
      const err = new Error('អ៊ីមែលនេះត្រូវបានចុះឈ្មោះរួចហើយ (Email already exists)');
      err.status = 409;
      throw err;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await authRepository.create({ name, email, role: 'customer', passwordHash });
    const token = signToken(user);

    return { user: formatUser(user), token };
  },

  async login({ email, password }) {
    const user = await authRepository.findByEmail(email);
    if (!user) return null;

    const hash = user.passwordHash || user.password || '';
    if (!hash) return null;
    const ok = await bcrypt.compare(password, hash);
    if (!ok) return null;

    const token = signToken(user);
    return { user: formatUser(user), token };
  },

  async loginWithGoogle({ idToken, accessToken }) {
    const profile = await verifyGoogleProfile({ idToken, accessToken });
    if (!profile) return null;

    const isDesignatedAdmin = env.adminEmails.includes(profile.email);
    let user = await authRepository.findByEmail(profile.email);
    if (!user) {
      user = await authRepository.create({
        name: profile.name,
        email: profile.email,
        role: isDesignatedAdmin ? 'admin' : 'customer',
        passwordHash: '',
        photoURL: profile.photoURL,
        provider: 'google',
      });
    } else if (isDesignatedAdmin && user.role !== 'admin') {
      user = { ...user, role: 'admin' };
    }

    const token = signToken(user);
    return { user: formatUser(user), token };
  },

  async getMe(userId) {
    const user = await authRepository.findById(userId);
    return user ? formatUser(user) : null;
  },
};
