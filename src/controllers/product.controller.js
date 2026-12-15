import Product from '../models/product.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';


export const createProduct = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : '/images/default-product.png';
  const { name, description, price, category, stock } = req.body;
  const userId = req.user._id;

  const product = await Product.create({
    name,
    description,
    price,
    category,
    stock: stock || 0,
    image: imageUrl,
    user: userId,
  });

  res.status(201).json({ success: true, data: product });
});


export const getProducts = asyncHandler(async (req, res) => {
  const filter = { isDeleted: false };

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.minPrice) {
    filter.price = { ...filter.price, $gte: Number(req.query.minPrice) };
  }

  if (req.query.maxPrice) {
    filter.price = { ...filter.price, $lte: Number(req.query.maxPrice) };
  }

  const sortBy = req.query.sort || '-createdAt';
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const products = await Product.find(filter)
    .sort(sortBy)
    .skip(skip)
    .limit(limit)
    .populate('user', 'name email');

  const totalProducts = await Product.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: products.length,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(totalProducts / limit),
      totalProducts,
    },
    data: products,
  });
});


export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('user', 'name email');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({ success: true, data: product });
});


export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.user.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to update this product', 401);
  }

  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.status(200).json({ success: true, data: updatedProduct });
});


export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.user.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to delete this product', 401);
  }

  product.isDeleted = true;
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product removed from store successfully',
  });
});
