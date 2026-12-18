import { z } from 'zod';

export const storeProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(255),
  khmerName: z.string().max(255).optional(),
  brand: z.string().max(100).optional(),
  category: z.string().max(50).optional(),
  price: z.coerce.number().min(0),
  originalPrice: z.coerce.number().min(0).optional(),
  discountPercent: z.coerce.number().int().min(0).max(100).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  badge: z.string().max(50).nullable().optional(),
  sizes: z.array(z.coerce.number().int()).optional(),
  colors: z.array(z.string()).optional(),
  material: z.string().max(255).optional(),
  gender: z.string().max(50).optional(),
  description: z.string().optional(),
  images: z.array(z.string()).optional(),
});
