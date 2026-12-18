import { productRepository } from './product.repository.js';

export const productService = {
  list(filters = {}) {
    return productRepository.findAll(filters);
  },

  async detail(id) {
    const product = await productRepository.findById(id);
    if (!product) return null;

    const [related, reviews] = await Promise.all([
      productRepository.findRelated(product.category, product.id, 4),
      productRepository.findReviews(product.id),
    ]);

    return { ...product, related, reviews };
  },

  create(payload) {
    return productRepository.create({
      id: `prod-${Date.now()}`,
      name: payload.name,
      khmerName: payload.khmerName || payload.name,
      brand: payload.brand || 'StepUp Signature',
      category: payload.category || 'sneakers',
      price: Number(payload.price || 0),
      originalPrice: Number(payload.originalPrice ?? payload.price ?? 0),
      discountPercent: Number(payload.discountPercent || 0),
      rating: 5.0,
      reviewCount: 0,
      stock: Number(payload.stock ?? 10),
      isFeatured: Boolean(payload.isFeatured),
      isNewArrival: Boolean(payload.isNewArrival),
      badge: payload.badge ?? 'New',
      sizes: Array.isArray(payload.sizes) ? payload.sizes.map(Number) : [39, 40, 41, 42, 43],
      colors: Array.isArray(payload.colors) ? payload.colors : ['Black', 'White'],
      material: payload.material || 'Standard Footwear Material',
      gender: payload.gender || 'Unisex',
      description: payload.description || '',
      images: Array.isArray(payload.images) && payload.images.length
        ? payload.images
        : ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'],
    });
  },

  async update(id, payload) {
    const existing = await productRepository.findById(id);
    if (!existing) return null;

    const allowed = [
      'name', 'khmerName', 'brand', 'category', 'price', 'originalPrice',
      'discountPercent', 'stock', 'isFeatured', 'isNewArrival', 'badge',
      'material', 'gender', 'description', 'sizes', 'colors', 'images',
    ];

    const fields = {};
    for (const key of allowed) {
      if (payload[key] !== undefined) {
        const val = payload[key];
        if (key === 'price' || key === 'originalPrice') fields[key] = Number(val);
        else if (key === 'discountPercent' || key === 'stock') fields[key] = parseInt(val, 10);
        else if (key === 'isFeatured' || key === 'isNewArrival') fields[key] = Boolean(val);
        else if (key === 'sizes') fields[key] = (Array.isArray(val) ? val : []).map(Number);
        else fields[key] = val;
      }
    }

    return productRepository.update(id, fields);
  },

  delete(id) {
    return productRepository.delete(id);
  },
};
