import Product from '../models/Product.js';


export const createProduct = async (req, res) => {
  try {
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

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Create Product Error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


export const getProducts = async (req, res) => {
  try {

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

  } catch (error) {
    console.error('Get Products Error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


export const getProductById = async (req, res) => {
  try {

    const product = await Product.findById(req.params.id).populate('user', 'name email');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });

  } catch (error) {

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format'
      });
    }

    console.error('Get Product By ID Error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};



export const updateProduct = async (req, res) => {
  try {

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (product.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this product'
      });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: updatedProduct,
    });

  } catch (error) {

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format'
      });
    }

    console.error('Update Product Error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (product.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this product'
      });
    }

    product.isDeleted = true;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product removed from store successfully',
    });

  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format'
      });
    }

    console.error('Delete Product Error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
