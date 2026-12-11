import express from 'express';
import { Op } from 'sequelize';
import { sequelize } from '../models/index.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { DeliveryOption } from '../models/DeliveryOption.js';
import { CartItem } from '../models/CartItem.js';
import { requireAuth, HttpError } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

router.use(requireAuth);

async function expandOrderProducts(orders) {
  const productIds = new Set();
  for (const order of orders) {
    for (const item of order.products || []) {
      productIds.add(item.productId);
    }
  }

  const products = productIds.size > 0
    ? await Product.findAll({ where: { id: { [Op.in]: Array.from(productIds) } } })
    : [];
  const productMap = new Map(products.map((p) => [p.id, p]));

  return orders.map((order) => ({
    ...order.toJSON(),
    products: (order.products || []).map((item) => ({
      ...item,
      product: productMap.get(item.productId) || null,
    })),
  }));
}

router.get('/', asyncHandler(async (req, res) => {
  const expand = req.query.expand;
  const orders = await Order.unscoped().findAll({
    where: { userId: req.user.id },
    order: [['orderTimeMs', 'DESC']],
  });

  if (expand === 'products') {
    const expanded = await expandOrderProducts(orders);
    return res.json(expanded);
  }

  return res.json(orders);
}));

async function createOrderForUser(userId, transaction) {
  const txOpts = transaction ? { transaction } : {};

  const cartItems = await CartItem.findAll({
    where: { userId },
    ...txOpts,
  });

  if (cartItems.length === 0) {
    throw new HttpError(400, 'Cart is empty');
  }

  let totalBeforeTaxCents = 0;
  const orderProducts = [];

  for (const item of cartItems) {
    const product = await Product.findByPk(item.productId, txOpts);
    if (!product) {
      throw new HttpError(400, `Product not found: ${item.productId}`);
    }

    const deliveryOption = await DeliveryOption.findByPk(item.deliveryOptionId, txOpts);
    if (!deliveryOption) {
      throw new HttpError(400, `Invalid delivery option: ${item.deliveryOptionId}`);
    }

    totalBeforeTaxCents += product.priceCents * item.quantity + deliveryOption.priceCents;
    const estimatedDeliveryTimeMs = Date.now() + deliveryOption.deliveryDays * 24 * 60 * 60 * 1000;

    orderProducts.push({
      productId: item.productId,
      quantity: item.quantity,
      estimatedDeliveryTimeMs,
    });
  }

  const taxCents = Math.round(totalBeforeTaxCents * 0.1);
  const totalCostCents = totalBeforeTaxCents + taxCents;

  const createdOrder = await Order.create({
    userId,
    orderTimeMs: Date.now(),
    totalCostCents,
    products: orderProducts,
  }, txOpts);

  await CartItem.destroy({
    where: { userId },
    ...txOpts,
  });

  return createdOrder;
}

router.post('/', asyncHandler(async (req, res) => {
  const supportsTransactions = sequelize.getDialect() !== 'sqlite';
  const order = supportsTransactions
    ? await sequelize.transaction((transaction) => createOrderForUser(req.user.id, transaction))
    : await createOrderForUser(req.user.id);

  res.status(201).json(order);
}));

router.get('/:orderId', asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const expand = req.query.expand;

  const order = await Order.findOne({
    where: { id: orderId, userId: req.user.id },
  });
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (expand === 'products') {
    const [expanded] = await expandOrderProducts([order]);
    return res.json(expanded);
  }

  return res.json(order);
}));

export default router;
