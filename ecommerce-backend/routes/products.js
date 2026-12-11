import express from 'express';
import { Op } from 'sequelize';
import { sequelize } from '../models/index.js';
import { Product } from '../models/Product.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

const SORT_MAP = {
  price_asc: [['priceCents', 'ASC']],
  price_desc: [['priceCents', 'DESC']],
  newest: [['createdAt', 'DESC']],
};

router.get('/', asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : '';
  const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;

  const where = search
    ? {
      [Op.or]: [
        sequelize.where(sequelize.fn('LOWER', sequelize.col('name')), {
          [Op.like]: `%${search}%`,
        }),
        sequelize.where(sequelize.fn('LOWER', sequelize.col('keywords')), {
          [Op.like]: `%${search}%`,
        }),
      ],
    }
    : undefined;

  const order = SORT_MAP[sort] || [['createdAt', 'ASC']];

  if (hasPagination) {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 24));
    const offset = (page - 1) * limit;

    const { rows, count } = await Product.unscoped().findAndCountAll({
      where,
      order,
      limit,
      offset,
    });

    res.set('X-Total-Count', String(count));
    return res.json(rows);
  }

  const products = await Product.unscoped().findAll({
    where,
    order,
  });

  return res.json(products);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.json(product);
}));

export default router;
