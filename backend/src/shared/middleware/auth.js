import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return sendError(res, 'សូមចូលគណនីជាមុនសិន (Authentication required)', 401);
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = decoded;
    return next();
  } catch {
    return sendError(res, 'Token មិនត្រឹមត្រូវ ឬផុតកំណត់ (Invalid or expired token)', 401);
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return sendError(res, 'គ្មានសិទ្ធិចូលប្រើប្រាស់ផ្នែកគ្រប់គ្រង (Admin access required)', 403);
  }
  return next();
}
