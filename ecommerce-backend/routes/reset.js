import express from 'express';
import { CartItem } from '../models/CartItem.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { DeliveryOption } from '../models/DeliveryOption.js';
import { seedDefaults } from '../db/seed.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

router.post('/', asyncHandler(async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Reset endpoint is disabled in production' });
  }

  const configuredSecret = process.env.ADMIN_RESET_SECRET;
  if (configuredSecret && req.get('x-admin-secret') !== configuredSecret) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  await CartItem.destroy({ where: {} });
  await Order.destroy({ where: {} });
  await User.destroy({ where: {} });
  await Product.destroy({ where: {} });
  await DeliveryOption.destroy({ where: {} });

  await seedDefaults();

  return res.status(204).send();
}));

export default router;
