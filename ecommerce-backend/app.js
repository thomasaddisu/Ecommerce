import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { initAssociations } from './models/associations.js';
import authRoutes from './routes/auth.js';
import healthRoutes from './routes/health.js';
import productRoutes from './routes/products.js';
import deliveryOptionRoutes from './routes/deliveryOptions.js';
import cartItemRoutes from './routes/cartItems.js';
import orderRoutes from './routes/orders.js';
import resetRoutes from './routes/reset.js';
import paymentSummaryRoutes from './routes/paymentSummary.js';
import { errorHandler } from './middleware/errorHandler.js';
import { HttpError } from './middleware/auth.js';

initAssociations();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';

  app.set('trust proxy', 1);

  const configuredOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (!isProd) {
    configuredOrigins.push('http://localhost:5173', 'http://127.0.0.1:5173');
  }

  const allowedOrigins = new Set(configuredOrigins);

  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  app.use(cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      return callback(new HttpError(403, 'Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-secret'],
  }));

  if (!isTest) {
    app.use(morgan(isProd ? 'combined' : 'dev'));
  }

  app.use(express.json({ limit: '100kb' }));

  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => isTest,
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts, please try again later.' },
    skip: () => isTest,
  });

  app.use('/api', generalLimiter);
  app.use('/api/auth', authLimiter);

  // Serve product/icon images when requested directly from the backend
  app.use('/images', express.static(path.join(__dirname, 'images')));

  // Routes
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/delivery-options', deliveryOptionRoutes);
  app.use('/api/cart-items', cartItemRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/payment-summary', paymentSummaryRoutes);
  app.use('/api/reset', resetRoutes);

  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
