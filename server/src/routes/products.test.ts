import request from 'supertest';
import express from 'express';
import productRoutes from './products';
import authRoutes from './auth';
import { prisma } from '../lib/prisma';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

describe('Products API (Integration)', () => {
  let tokenUser1 = '';
  let tokenUser2 = '';
  let tokenAdmin = '';
  let productId = '';

    beforeAll(async () => {
    await prisma.product.deleteMany();
    await prisma.user.deleteMany();

    const res1 = await request(app).post('/api/auth/register').send({ email: 'user1@mail.ru', password: 'password123' });
    tokenUser1 = res1.body.token;

    const res2 = await request(app).post('/api/auth/register').send({ email: 'user2@mail.ru', password: 'password123' });
    tokenUser2 = res2.body.token;

    const res3 = await request(app).post('/api/auth/register').send({ email: 'admin@mail.ru', password: 'password123' });
    
    // Меняем роль в базе
    await prisma.user.update({
      where: { email: 'admin@mail.ru' },
      data: { role: 'ADMIN' }
    });

    // ⚠️ ВАЖНО: Логинимся заново, чтобы получить токен с ролью ADMIN
    const loginRes = await request(app).post('/api/auth/login').send({ email: 'admin@mail.ru', password: 'password123' });
    tokenAdmin = loginRes.body.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('1. Ошибка 401 без токена', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(401);
  });

  it('2. Создание товара', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ name: 'Стрейч', category: 'Упаковка', price: 500, quantity: 10, description: 'Прочная' });
    expect(res.statusCode).toBe(201);
    productId = res.body.id;
  });

  it('3. Ошибка валидации (нет полей)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ name: 'Без цены' });
    expect(res.statusCode).toBe(400);
  });

  it('4. USER1 видит только свои товары', async () => {
    const res = await request(app).get('/api/products').set('Authorization', `Bearer ${tokenUser1}`);
    expect(res.body.length).toBe(1);
  });

  it('5. USER2 видит 0 товаров', async () => {
    const res = await request(app).get('/api/products').set('Authorization', `Bearer ${tokenUser2}`);
    expect(res.body.length).toBe(0);
  });

  it('6. ADMIN видит все товары', async () => {
    const res = await request(app).get('/api/products').set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.body.length).toBe(1);
  });

  it('7. Поиск по названию', async () => {
    const res = await request(app).get('/api/products?search=Стрейч').set('Authorization', `Bearer ${tokenUser1}`);
    expect(res.body.length).toBe(1);
  });

  it('8. Поиск по категории', async () => {
    const res = await request(app).get('/api/products?search=Упаковка').set('Authorization', `Bearer ${tokenUser1}`);
    expect(res.body.length).toBe(1);
  });

  it('9. Сортировка по цене', async () => {
    await request(app).post('/api/products').set('Authorization', `Bearer ${tokenUser1}`).send({ name: 'Дорогой', category: 'Тест', price: 2000, quantity: 1 });
    const res = await request(app).get('/api/products?sortBy=price').set('Authorization', `Bearer ${tokenUser1}`);
    expect(res.body[0].price).toBeLessThan(res.body[1].price);
  });

  it('10. Обновление товара (владелец)', async () => {
    const res = await request(app).patch(`/api/products/${productId}`).set('Authorization', `Bearer ${tokenUser1}`).send({ price: 600 });
    expect(res.statusCode).toBe(200);
    expect(res.body.price).toBe(600);
  });

  it('11. Ошибка обновления чужого товара', async () => {
    const res = await request(app).patch(`/api/products/${productId}`).set('Authorization', `Bearer ${tokenUser2}`).send({ price: 100 });
    expect(res.statusCode).toBe(403);
  });

  it('12. Ошибка удаления чужого товара', async () => {
    const res = await request(app).delete(`/api/products/${productId}`).set('Authorization', `Bearer ${tokenUser2}`);
    expect(res.statusCode).toBe(403);
  });

  it('13. Удаление товара админом', async () => {
    const res = await request(app).delete(`/api/products/${productId}`).set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.statusCode).toBe(200);
  });
});