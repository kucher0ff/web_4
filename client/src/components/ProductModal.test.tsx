import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProductModal } from './ProductModal';

describe('ProductModal', () => {
  it('должен отображать поля формы при открытии', () => {
    render(
      <ProductModal 
        open={true} 
        onClose={vi.fn()} 
        onSave={vi.fn()} 
        initialData={null} 
      />
    );

    // Проверяем заголовок
    expect(screen.getByText('Добавить товар')).toBeInTheDocument();
    
    // В модалке 4 текстовых поля (Название, Категория, Цена, Количество). 
    // Проверим, что они отрисовались
    expect(screen.getAllByRole('spinbutton').length).toBe(2); // Поля цена и количество (type="number")
    expect(screen.getAllByRole('textbox').length).toBe(3);    // Поля название и категория
    
    // Проверяем кнопки
    expect(screen.getByRole('button', { name: 'Сохранить' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Отмена' })).toBeInTheDocument();
  });
});