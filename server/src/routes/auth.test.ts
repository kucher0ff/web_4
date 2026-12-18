import request from 'supertest';
import express from 'express';
import authRoutes from './auth';
import { prisma } from '../lib/prisma';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('Auth API (Integration)', () => {
  beforeEach(async () => {
    await prisma.product.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('1. Успешная регистрация', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@mail.ru', password: 'password123' });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
  });

  it('2. Ошибка при пустом пароле', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test2@mail.ru', password: '' });
    expect(res.statusCode).toBe(400);
  });

  it('3. Ошибка при коротком пароле', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test3@mail.ru', password: '123' });
    expect(res.statusCode).toBe(400);
  });

  it('4. Ошибка при дубликате email', async () => {
    await request(app).post('/api/auth/register').send({ email: 'dup@mail.ru', password: 'password123' });
    const res = await request(app).post('/api/auth/register').send({ email: 'dup@mail.ru', password: 'password123' });
    expect(res.statusCode).toBe(400);
  });

  it('5. Успешный вход', async () => {
    await request(app).post('/api/auth/register').send({ email: 'login@mail.ru', password: 'password123' });
    const res = await request(app).post('/api/auth/login').send({ email: 'login@mail.ru', password: 'password123' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('6. Ошибка входа с неверным паролем', async () => {
    await request(app).post('/api/auth/register').send({ email: 'wrong@mail.ru', password: 'password123' });
    const res = await request(app).post('/api/auth/login').send({ email: 'wrong@mail.ru', password: 'wrong' });
    expect(res.statusCode).toBe(401);
  });
});