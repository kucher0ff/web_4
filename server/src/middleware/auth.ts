import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Требуется авторизация (нет токена)' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Проверяем токен с помощью секретного ключа
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      userId: string;
      role: string;
    };

    // Прикрепляем данные пользователя к запросу, чтобы использовать их в роутах
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    
    next(); // Передаем управление дальше
  } catch (error) {
    res.status(401).json({ error: 'Неверный или просроченный токен' });
  }
};