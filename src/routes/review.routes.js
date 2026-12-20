import express from 'express';
import { addOrUpdateReview, deleteReview} from '../controllers/review.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/:id/reviews', protect, addOrUpdateReview); // :id product ID
router.delete('/:id/reviews/:reviewId', protect, deleteReview);

export default router;
