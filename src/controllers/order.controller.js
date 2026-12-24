import Order from '../models/order.model.js';
import Product from '../models/product.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';


export const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;


  if (!orderItems || orderItems.length === 0) {
    throw new AppError('No order items', 400);
  }
  // console.log('🔍 DEBUG PROMISE:', typeof Promise, Promise);

  const productsFromDB = await Promise.all(
    orderItems.map(async (item) => {
      const product = await Product.findById(item.product);

      if (!product) {
        throw new AppError(`Product not found: ${item.product}`, 404);
      }

      if (product.stock < item.qty) {
        throw new AppError(`Not enough stock for product: ${product.name}`, 400);
      }

      return product;
    })
  );

  const itemsPrice = orderItems.reduce(
    (acc, item) => acc + (productsFromDB.find((p) => p._id.toString() === item.product.toString()).price * item.qty),
    0
  );

  const taxPrice = Number((itemsPrice * 0.15).toFixed(2)); // 15% tax
  const shippingPrice = itemsPrice > 100 ? 0 : 10; // Free shipping over 100
  const totalPrice = Number((itemsPrice + taxPrice + shippingPrice).toFixed(2));

  const order = new Order({
    user: req.user._id,
    orderItems: orderItems.map((item) => ({
      ...item,

      price: productsFromDB.find((p) => p._id.toString() === item.product.toString()).price,
      name: productsFromDB.find((p) => p._id.toString() === item.product.toString()).name,
      image: productsFromDB.find((p) => p._id.toString() === item.product.toString()).image,
    })),
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  });

  const createdOrder = await order.save();

  await Promise.all(
    orderItems.map(async (item) => {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.qty }, // Atomically decrease stock
      });
    })
  );

  res.status(201).json({
    success: true,
    data: createdOrder,
  });
});


export const getOrderById = asyncHandler(async (req, res) => {

  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('orderItems.product', 'name image price');

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to view this order', 403);
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});



export const getMyOrders = asyncHandler(async (req, res) => {
  // all orders
  const orders = await Order.find({ user: req.user._id })
    .populate('user', 'name email')
    .populate('orderItems.product', 'name image price')
    .sort({ createdAt: -1 }); //  newest first

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});



export const updateOrder = asyncHandler(async (req, res) => {

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (req.body.isPaid !== undefined) {
    order.isPaid = req.body.isPaid;
    if (order.isPaid) {
      order.paidAt = Date.now();
    }
  }

  if (req.body.isDelivered !== undefined) {
    order.isDelivered = req.body.isDelivered;
    if (order.isDelivered) {
      order.deliveredAt = Date.now(); //record date
    }
  }

  if (req.body.status) {
    order.status = req.body.status;
  }

  const updatedOrder = await order.save();

  await updatedOrder.populate('user', 'name email');
  await updatedOrder.populate('orderItems.product', 'name image price');

  res.status(200).json({
    success: true,
    data: updatedOrder,
  });
});



export const cancelOrder = asyncHandler(async (req, res) => {

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.user.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to cancel this order', 403);
  }

  if (order.status !== 'Pending') {
    throw new AppError('Order cannot be cancelled. Status is already: ' + order.status, 400);
  }

  await Promise.all(
    order.orderItems.map(async (item) => {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.qty }, // Add back quantity
      });
    })
  );

  order.status = 'Cancelled';
  await order.save();


  await order.populate('user', 'name email');
  await order.populate('orderItems.product', 'name image price');


  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully stock has  returned.',
    data: order,
  });
});
