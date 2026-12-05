import express from 'express';
import { createProduct, getProducts, getProductById, updateProduct  } from '../controllers/productController.js';
import upload from '../middlewares/uploadMiddleware.js';
import { protect } from '../middlewares/authMiddleware.js';


const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

router.post('/',protect, upload.single('image'), createProduct);
router.put('/:id', protect, updateProduct);

export default router;
