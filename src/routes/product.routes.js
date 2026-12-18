import express from 'express';
import { createProduct, getProducts, getProductById, updateProduct, deleteProduct } from '../controllers/product.controller.js';
import upload from '../middlewares/upload.middleware.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/authorize.middleware.js';


const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

router.post('/',protect,authorize('admin'), upload.single('image'), createProduct);
router.put('/:id', protect, authorize('admin'),updateProduct);
router.delete('/:id', protect,authorize('admin'), deleteProduct);

export default router;
