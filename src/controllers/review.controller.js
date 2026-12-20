import Product from '../models/product.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';


export const addOrUpdateReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const productId = req.params.id;

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const existingReview = product.reviews.find(
    (review) => review.user.toString() === req.user._id.toString()
  );

  if (existingReview) {
    existingReview.rating = rating;
    existingReview.comment = comment;
  } else {
    product.reviews.push({
      user: req.user._id,
      rating,
      comment,
    });
  }

  const totalRating = product.reviews.reduce((sum, review) => sum + review.rating, 0);
  product.averageRating = totalRating / product.reviews.length;
  product.numReviews = product.reviews.length;

  await product.save();

  await product.populate({
    path: 'reviews.user',
    select: 'name email'
  });

  res.status(200).json({
    success: true,
    data: product,
  });
});


export const deleteReview = asyncHandler(async (req, res) => {
  const productId = req.params.id;
  const reviewId = req.params.reviewId;

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const review = product.reviews.find(
    (r) => r._id.toString() === reviewId.toString()
  );

  if (!review) {
    throw new AppError('Review not found', 404);
  }

  if (review.user.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to delete this review', 403);
  }

  product.reviews.pull(reviewId);

  if (product.reviews.length === 0) {
    product.averageRating = 0;
    product.numReviews = 0;
  } else {
    const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
    product.averageRating = totalRating / product.reviews.length;
    product.numReviews = product.reviews.length;
  }

  await product.save();

  await product.populate({
    path: 'reviews.user',
    select: 'name email',
  });

  res.status(200).json({
    success: true,
    message: 'Review removed successfully',
    data: product,
  });
});
