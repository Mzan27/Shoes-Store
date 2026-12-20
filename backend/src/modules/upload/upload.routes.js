import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { authenticate, requireAdmin } from '../../shared/middleware/auth.js';
import { asyncHandler, sendCreated, sendError } from '../../shared/utils/apiResponse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_DIR = path.resolve(__dirname, '../../../uploads/products');

const ALLOWED_MIME_EXT = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export const uploadAdminRouter = Router();
uploadAdminRouter.use(authenticate, requireAdmin);

uploadAdminRouter.post('/product-image', asyncHandler(async (req, res) => {
  const { dataUrl, fileName = 'shoe' } = req.body || {};
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return sendError(res, 'Invalid image payload. Expected a base64 data URL.', 400);
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    return sendError(res, 'Malformed image data URL.', 400);
  }

  const mimeType = match[1].toLowerCase();
  const ext = ALLOWED_MIME_EXT[mimeType];
  if (!ext) {
    return sendError(res, 'Unsupported format. Please upload WebP, JPG, or PNG.', 415);
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > MAX_BYTES) {
    return sendError(res, 'Image exceeds 5MB limit.', 413);
  }

  const safeSlug = String(fileName)
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'shoe';

  const uniqueName = `${safeSlug}-${Date.now()}.${ext}`;
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, uniqueName), buffer);

  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.get('host');
  const publicUrl = `${protocol}://${host}/uploads/products/${uniqueName}`;

  return sendCreated(
    res,
    {
      url: publicUrl,
      path: `/uploads/products/${uniqueName}`,
      fileName: uniqueName,
      mimeType,
      sizeBytes: buffer.length,
    },
    'Product image uploaded successfully'
  );
}));
