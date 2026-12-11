import express from 'express';
import { z } from 'zod';
import { CartItem } from '../models/CartItem.js';
import { Product } from '../models/Product.js';
import { DeliveryOption } from '../models/DeliveryOption.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { validateBody } from '../middleware/validate.js';

const router = express.Router();

const addToCartSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be between 1 and 10').max(10, 'Quantity must be between 1 and 10'),
});

const updateCartSchema = z.object({
  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be between 1 and 10').max(10, 'Quantity must be between 1 and 10').optional(),
  deliveryOptionId: z.string().trim().min(1).optional(),
}).refine((data) => data.quantity !== undefined || data.deliveryOptionId !== undefined, {
  message: 'At least one of quantity or deliveryOptionId is required',
});

router.use(requireAuth);

router.get('/', asyncHandler(async (req, res) => {
  const expand = req.query.expand;
  const includeProduct = expand === 'product';

  const cartItems = await CartItem.findAll({
    where: { userId: req.user.id },
    ...(includeProduct ? { include: [{ model: Product }] } : {}),
  });

  if (includeProduct) {
    const formatted = cartItems.map((item) => {
      const json = item.toJSON();
      const product = json.Product || null;
      delete json.Product;
      return {
        ...json,
        product,
      };
    });
    return res.json(formatted);
  }

  return res.json(cartItems);
}));

router.post('/', validateBody(addToCartSchema), asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findByPk(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  let cartItem = await CartItem.findOne({
    where: { userId: req.user.id, productId },
  });

  if (cartItem) {
    const nextQuantity = cartItem.quantity + quantity;
    if (nextQuantity > 10) {
      return res.status(400).json({ error: 'Quantity for a single product cannot exceed 10' });
    }
    cartItem.quantity = nextQuantity;
    await cartItem.save();
    return res.status(200).json(cartItem);
  }

  cartItem = await CartItem.create({
    userId: req.user.id,
    productId,
    quantity,
    deliveryOptionId: '1',
  });

  return res.status(201).json(cartItem);
}));

router.put('/:productId', validateBody(updateCartSchema), asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity, deliveryOptionId } = req.body;

  const cartItem = await CartItem.findOne({
    where: { userId: req.user.id, productId },
  });
  if (!cartItem) {
    return res.status(404).json({ error: 'Cart item not found' });
  }

  if (quantity !== undefined) {
    cartItem.quantity = quantity;
  }

  if (deliveryOptionId !== undefined) {
    const deliveryOption = await DeliveryOption.findByPk(deliveryOptionId);
    if (!deliveryOption) {
      return res.status(400).json({ error: 'Invalid delivery option' });
    }
    cartItem.deliveryOptionId = deliveryOptionId;
  }

  await cartItem.save();
  return res.json(cartItem);
}));

router.delete('/:productId', asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const cartItem = await CartItem.findOne({
    where: { userId: req.user.id, productId },
  });
  if (!cartItem) {
    return res.status(404).json({ error: 'Cart item not found' });
  }

  await cartItem.destroy();
  return res.status(204).send();
}));

export default router;
