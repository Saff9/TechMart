import express from 'express';
import { createOrder, getMyOrders, getOrderById, updateOrder } from '../controllers/order.controller.js';
import { admin, protect } from '../middlewares/auth.middleware.js';

const router = express.Router();


router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id', protect, admin, updateOrder)

export default router;
