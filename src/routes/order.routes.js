import express from 'express';
import { cancelOrder, createOrder, getMyOrders, getOrderById, updateOrder } from '../controllers/order.controller.js';
import { admin, protect } from '../middlewares/auth.middleware.js';

const router = express.Router();


router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id', protect, admin, updateOrder);
router.put('/:id/cancel', protect, cancelOrder);

export default router;
