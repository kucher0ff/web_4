import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { LoginPage } from './LoginPage';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';

describe('LoginPage', () => {
  it('должен отображать заголовок и поля ввода', () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Вход в систему')).toBeInTheDocument();
    
    // Ищем поля ввода по роли и плейсхолдеру, это надежнее
    expect(screen.getAllByRole('textbox')[0]).toBeInTheDocument();
    
    // Ищем кнопку по роли
    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument();
  });
});