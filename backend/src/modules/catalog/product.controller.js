import { productService } from './product.service.js';
import { sendCreated, sendError, sendSuccess } from '../../shared/utils/apiResponse.js';

export const productController = {
  async index(req, res) {
    const products = await productService.list(req.query);
    return sendSuccess(res, products, 'OK', 200, { count: products.length });
  },

  async show(req, res) {
    const detail = await productService.detail(req.params.id);
    if (!detail) return sendError(res, 'Product not found', 404);
    return sendSuccess(res, detail);
  },

  async store(req, res) {
    const product = await productService.create(req.validated);
    return sendCreated(res, product, 'Product created successfully');
  },

  async update(req, res) {
    const product = await productService.update(req.params.id, req.body);
    if (!product) return sendError(res, 'Product not found', 404);
    return sendSuccess(res, product, 'Product updated successfully');
  },

  async destroy(req, res) {
    const deleted = await productService.delete(req.params.id);
    if (!deleted) return sendError(res, 'Product not found', 404);
    return sendSuccess(res, null, 'Product deleted successfully');
  },
};
