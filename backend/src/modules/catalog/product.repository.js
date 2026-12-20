import { store } from '../../config/firestore.js';

function normalizeProduct(p) {
  if (!p) return null;
  return {
    id: p.id,
    name: p.name || '',
    khmerName: p.khmerName || p.khmer_name || p.name || '',
    brand: p.brand || '',
    category: p.category || 'sneakers',
    price: Number(p.price || 0),
    originalPrice: Number(p.originalPrice ?? p.original_price ?? p.price ?? 0),
    discountPercent: Number(p.discountPercent ?? p.discount_percent ?? 0),
    rating: Number(p.rating || 5.0),
    reviewCount: Number(p.reviewCount ?? p.review_count ?? 0),
    stock: Number(p.stock ?? 0),
    isFeatured: Boolean(p.isFeatured ?? p.is_featured),
    isNewArrival: Boolean(p.isNewArrival ?? p.is_new_arrival),
    badge: p.badge || null,
    sizes: Array.isArray(p.sizes) ? p.sizes.map(Number) : [],
    colors: Array.isArray(p.colors) ? p.colors : [],
    material: p.material || '',
    gender: p.gender || 'Unisex',
    description: p.description || '',
    images: Array.isArray(p.images) ? p.images : [],
    createdAt: p.createdAt || null,
  };
}

export const productRepository = {
  async findAll(filters = {}) {
    let items = (await store.list('products')).map(normalizeProduct);

    if (filters.category && filters.category !== 'all') {
      if (filters.category === 'sale') {
        items = items.filter((p) => p.discountPercent > 0 || p.originalPrice > p.price);
      } else {
        const cat = String(filters.category).toLowerCase();
        items = items.filter((p) => p.category.toLowerCase() === cat);
      }
    }

    if (filters.brand && filters.brand !== 'all') {
      const b = String(filters.brand).toLowerCase();
      items = items.filter((p) => p.brand.toLowerCase() === b);
    }

    if (filters.featured === 'true' || filters.featured === true) {
      items = items.filter((p) => p.isFeatured);
    }

    if (filters.newArrival === 'true' || filters.newArrival === true) {
      items = items.filter((p) => p.isNewArrival);
    }

    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      items = items.filter((p) => p.price >= Number(filters.minPrice));
    }

    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      items = items.filter((p) => p.price <= Number(filters.maxPrice));
    }

    if (filters.size) {
      const targetSize = Number(filters.size);
      items = items.filter((p) => p.sizes.includes(targetSize));
    }

    if (filters.search && String(filters.search).trim()) {
      const q = String(filters.search).toLowerCase().trim();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.khmerName.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    const sort = filters.sort;
    if (sort === 'price-low' || sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    else if (sort === 'price-high' || sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') items.sort((a, b) => b.rating - a.rating);
    else if (sort === 'popular') items.sort((a, b) => b.reviewCount - a.reviewCount);
    else if (sort === 'discount') items.sort((a, b) => b.discountPercent - a.discountPercent);
    else items.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    return items;
  },

  async findById(id) {
    const p = await store.get('products', id);
    return normalizeProduct(p);
  },

  async findRelated(category, excludeId, limit = 4) {
    const all = (await store.list('products')).map(normalizeProduct);
    return all.filter((p) => p.category === category && p.id !== excludeId).slice(0, limit);
  },

  async findReviews(productId) {
    const all = await store.list('reviews');
    return all
      .filter((r) => r.productId === productId && (r.status || 'Approved') === 'Approved')
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },

  async create(p) {
    const created = await store.set('products', p.id, {
      ...p,
      createdAt: new Date().toISOString(),
    });
    return normalizeProduct(created);
  },

  async update(id, fields) {
    const updated = await store.update('products', id, fields);
    return normalizeProduct(updated);
  },

  delete(id) {
    return store.remove('products', id);
  },
};
