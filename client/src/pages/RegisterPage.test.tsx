import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { RegisterPage } from './RegisterPage';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';

describe('RegisterPage', () => {
  it('должен отображать поля для регистрации', () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Регистрация')).toBeInTheDocument();
    
    // Проверяем наличие полей ввода (по роли textbox) и кнопки
    expect(screen.getAllByRole('textbox').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Создать аккаунт' })).toBeInTheDocument();
  });
});