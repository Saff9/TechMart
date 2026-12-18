import express from 'express';
import { addOrUpdateReview } from '../controllers/review.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/:id/reviews', protect, addOrUpdateReview); // :id product ID

export default router;
