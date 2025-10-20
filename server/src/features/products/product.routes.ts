import { Router } from 'express';
import { ProductController } from './product.controller.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { createProductSchema, updateProductSchema, productIdSchema } from './product.validation.js';
import { z } from '../../../../shared/src/index';

const router = Router();
const productController = new ProductController();

// Public routes
router.get('/', productController.getAllProducts.bind(productController));
router.get('/search', productController.searchProducts.bind(productController));
router.get('/:id', 
  validateRequest({ params: productIdSchema }), 
  productController.getProductById.bind(productController)
);
router.get('/category/:categoryId', 
  validateRequest({ params: z.object({ categoryId: z.string().min(1) }) }), 
  productController.getProductsByCategory.bind(productController)
);

// Protected routes (admin only) - TODO: Add auth middleware
router.post('/', 
  validateRequest({ body: createProductSchema }), 
  productController.createProduct.bind(productController)
);
router.put('/:id', 
  validateRequest({ params: productIdSchema, body: updateProductSchema }), 
  productController.updateProduct.bind(productController)
);
router.delete('/:id', 
  validateRequest({ params: productIdSchema }), 
  productController.deleteProduct.bind(productController)
);

export default router;