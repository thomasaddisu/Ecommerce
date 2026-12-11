import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { sequelize } from '../models/index.js';
import { CartItem, Order, User } from '../models/associations.js';
import { runMigrations } from '../db/migrate.js';
import { seedDefaults } from '../db/seed.js';

describe('Ecommerce Backend API', () => {
  let userAToken;
  let userBToken;
  let sampleProduct;
  let userAOrderId;

  beforeAll(async () => {
    await runMigrations();
    await seedDefaults();
    await CartItem.destroy({ where: {} });
    await Order.destroy({ where: {} });
    await User.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'connected' });
  });

  it('GET /api/products lists seeded products and supports SQL search', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);

    sampleProduct = res.body[0];

    const searchRes = await request(app).get('/api/products?search=socks');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.length).toBeGreaterThan(0);
    expect(searchRes.body[0].name.toLowerCase()).toContain('socks');

    const singleRes = await request(app).get(`/api/products/${sampleProduct.id}`);
    expect(singleRes.status).toBe(200);
    expect(singleRes.body.id).toBe(sampleProduct.id);

    const missingRes = await request(app).get('/api/products/non-existent-id');
    expect(missingRes.status).toBe(404);
  });

  it('blocks unauthenticated access to cart, payment summary, and orders', async () => {
    const endpoints = [
      ['get', '/api/cart-items'],
      ['post', '/api/cart-items'],
      ['get', '/api/payment-summary'],
      ['get', '/api/orders'],
      ['post', '/api/orders'],
    ];

    for (const [method, url] of endpoints) {
      const res = await request(app)[method](url);
      expect(res.status).toBe(401);
    }
  });

  it('registers, logs in, and validates auth payloads', async () => {
    const badRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' });
    expect(badRes.status).toBe(400);

    const regA = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });
    expect(regA.status).toBe(201);
    expect(regA.body.token).toBeTruthy();
    expect(regA.body.user.email).toBe('alice@example.com');
    userAToken = regA.body.token;

    const dupRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice 2', email: 'ALICE@example.com', password: 'password123' });
    expect(dupRes.status).toBe(409);

    const wrongPass = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'wrongpassword' });
    expect(wrongPass.status).toBe(401);

    const loginA = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'password123' });
    expect(loginA.status).toBe(200);
    expect(loginA.body.token).toBeTruthy();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('alice@example.com');

    const regB = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Bob', email: 'bob@example.com', password: 'password123' });
    expect(regB.status).toBe(201);
    userBToken = regB.body.token;
  });

  it('isolates cart items and payment summaries per user', async () => {
    const addRes = await request(app)
      .post('/api/cart-items')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ productId: sampleProduct.id, quantity: 2 });
    expect(addRes.status).toBe(201);
    expect(addRes.body.quantity).toBe(2);

    const tooManyRes = await request(app)
      .post('/api/cart-items')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ productId: sampleProduct.id, quantity: 9 });
    expect(tooManyRes.status).toBe(400);

    const cartA = await request(app)
      .get('/api/cart-items?expand=product')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(cartA.status).toBe(200);
    expect(cartA.body).toHaveLength(1);
    expect(cartA.body[0].product.id).toBe(sampleProduct.id);

    const cartB = await request(app)
      .get('/api/cart-items')
      .set('Authorization', `Bearer ${userBToken}`);
    expect(cartB.status).toBe(200);
    expect(cartB.body).toHaveLength(0);

    const bobDeleteAttempt = await request(app)
      .delete(`/api/cart-items/${sampleProduct.id}`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(bobDeleteAttempt.status).toBe(404);

    const summaryA = await request(app)
      .get('/api/payment-summary')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(summaryA.status).toBe(200);
    expect(summaryA.body.totalItems).toBe(2);
    expect(summaryA.body.productCostCents).toBe(sampleProduct.priceCents * 2);
  });

  it('creates transactional orders and scopes orders per user', async () => {
    const createOrderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(createOrderRes.status).toBe(201);
    expect(typeof createOrderRes.body.orderTimeMs).toBe('number');
    userAOrderId = createOrderRes.body.id;

    const cartAfterOrder = await request(app)
      .get('/api/cart-items')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(cartAfterOrder.status).toBe(200);
    expect(cartAfterOrder.body).toHaveLength(0);

    const ordersA = await request(app)
      .get('/api/orders?expand=products')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(ordersA.status).toBe(200);
    expect(ordersA.body).toHaveLength(1);
    expect(ordersA.body[0].products[0].product.id).toBe(sampleProduct.id);

    const bobOrderAttempt = await request(app)
      .get(`/api/orders/${userAOrderId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(bobOrderAttempt.status).toBe(404);
  });

  it('protects /api/reset in production and when ADMIN_RESET_SECRET is set', async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const prodRes = await request(app).post('/api/reset');
    expect(prodRes.status).toBe(403);
    process.env.NODE_ENV = prevEnv;

    process.env.ADMIN_RESET_SECRET = 'super-secret';
    const noSecretRes = await request(app).post('/api/reset');
    expect(noSecretRes.status).toBe(403);
    delete process.env.ADMIN_RESET_SECRET;
  });
});
