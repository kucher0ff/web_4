import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', async (req: AuthRequest, res) => {
  try {
    const { search, sortBy } = req.query;
    const whereClause: any = {};
    if (req.userRole !== 'ADMIN') {
      whereClause.userId = req.userId;
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: String(search) } },
        { category: { contains: String(search) } },
      ];
    }

    let orderByClause: any = { createdAt: 'desc' };
    if (sortBy === 'name') orderByClause = { name: 'asc' };
    if (sortBy === 'price') orderByClause = { price: 'asc' };
    if (sortBy === 'price_desc') orderByClause = { price: 'desc' };

    const products = await prisma.product.findMany({
      where: whereClause,
      orderBy: orderByClause,
    });

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка при получении товаров' });
  }
});

router.post('/', async (req: AuthRequest, res) => {
  try {
    const { name, category, price, quantity, description } = req.body;

    // Валидация
    if (!name || !category || price === undefined || quantity === undefined) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        category,
        price: Number(price),
        quantity: Number(quantity),
        description,
        userId: req.userId!, // Привязываем товар к текущему пользователю
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка при создании товара' });
  }
});

router.patch('/:id', async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ error: 'Товар не найден' });

    if (req.userRole !== 'ADMIN' && product.userId !== req.userId) {
      return res.status(403).json({ error: 'Нет прав на редактирование этого товара' });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: req.body,
    });

    res.json(updatedProduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка при обновлении товара' });
  }
});

router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const id = req.params.id as string;
    
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ error: 'Товар не найден' });

    if (req.userRole !== 'ADMIN' && product.userId !== req.userId) {
      return res.status(403).json({ error: 'Нет прав на удаление этого товара' });
    }

    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Товар успешно удален' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка при удалении товара' });
  }
});

export default router;