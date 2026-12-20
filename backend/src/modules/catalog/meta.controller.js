import { store } from '../../config/firestore.js';
import { sendCreated, sendError, sendSuccess } from '../../shared/utils/apiResponse.js';

export const metaController = {
  async categories(_req, res) {
    const data = await store.list('categories');
    return sendSuccess(res, data);
  },

  async createCategory(req, res) {
    const name = String(req.body?.name || '').trim();
    if (!name) return sendError(res, 'Category name is required', 422);
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const created = await store.set('categories', id, {
      name,
      khmerName: req.body?.khmerName || name,
      icon: req.body?.icon || '👟',
      description: req.body?.description || '',
    });
    return sendCreated(res, created, 'Category created successfully');
  },

  async brands(_req, res) {
    const data = await store.list('brands');
    return sendSuccess(res, data);
  },
};
