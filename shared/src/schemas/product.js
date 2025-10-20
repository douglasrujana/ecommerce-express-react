import { z } from 'zod';
export const createProductSchema = z.object({
    name: z.string().min(1, 'Name is required').max(255),
    description: z.string().min(1, 'Description is required'),
    price: z.number().positive('Price must be positive'),
    stock: z.number().int().min(0, 'Stock must be non-negative'),
    imageUrl: z.string().url().optional(),
    categoryId: z.string().min(1, 'Category ID is required'),
});
export const updateProductSchema = createProductSchema.partial();
export const productIdSchema = z.object({
    id: z.string().min(1, 'Product ID is required'),
});
