import { authenticate } from './auth';
import { Request, Response } from 'express';

describe('Middleware Auth (Unit)', () => {
  it('должен вернуть 401, если нет заголовка Authorization', () => {
    const req = { headers: {} } as Request;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Требуется авторизация (нет токена)' });
    expect(next).not.toHaveBeenCalled();
  });

  it('должен вернуть 401, если токен невалидный', () => {
    const req = { headers: { authorization: 'Bearer invalid_token' } } as Request;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Неверный или просроченный токен' });
  });
});