import express from 'express';
import { sequelize } from '../models/index.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.json({ status: 'ok', db: 'connected' });
  } catch {
    return res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

export default router;

