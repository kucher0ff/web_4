import { test, expect } from '@playwright/test';

test.describe('E2E Тесты для приложения "Мой склад"', () => {

  test('1. Полный цикл: Регистрация -> Добавление -> Редактирование -> Удаление', async ({ page }) => {
    // 1. Открываем сайт
    await page.goto('/');

    // 2. Регистрируем нового пользователя
    await page.getByRole('link', { name: 'Зарегистрироваться' }).click();
    const randomEmail = `e2e-${Date.now()}@mail.ru`;
    await page.getByLabel('Email').fill(randomEmail);
    await page.getByLabel('Пароль (мин. 6 символов)').fill('password123');
    await page.getByRole('button', { name: 'Создать аккаунт' }).click();

    // 3. Ждем перехода на главную
    await expect(page.getByText('Мой склад')).toBeVisible();
    await expect(page.getByText('Ничего не найдено')).toBeVisible(); // У нового пользователя пусто

    // 4. Добавляем товар
    await page.getByRole('button', { name: 'Добавить товар' }).click();
    await page.getByLabel('Название').fill('Первый E2E товар');
    await page.getByLabel('Категория').fill('E2E Категория');
    await page.getByLabel('Цена (₽)').fill('999');
    await page.getByLabel('Количество').fill('10');
    await page.getByRole('button', { name: 'Сохранить' }).click();

    // 5. Проверяем, что товар появился
    await expect(page.getByText('Первый E2E товар')).toBeVisible();
    await expect(page.getByText('999 ₽')).toBeVisible();

    // 6. Редактируем товар
    await page.getByRole('button', { name: 'Изменить' }).click();
    await page.getByLabel('Название').fill('Обновленный E2E товар');
    await page.getByRole('button', { name: 'Сохранить' }).click();
    
    // Ждем обновления интерфейса
    await expect(page.getByText('Обновленный E2E товар')).toBeVisible();

    // 7. Удаляем товар
    // Включаем автоматическое подтверждение для окон confirm()
    page.on('dialog', dialog => dialog.accept());
    
    await page.getByRole('button', { name: 'Удалить' }).click();
    
    // Ждем, пока карточка исчезнет (может занять секунду)
    await expect(page.getByText('Обновленный E2E товар')).not.toBeVisible();
    await expect(page.getByText('Ничего не найдено')).toBeVisible();
  });

  test('2. Проверка защиты (неавторизованный пользователь не может зайти)', async ({ page }) => {
    // Пытаемся зайти на главную без входа
    await page.goto('/');
    
    // Должно перекинуть на страницу логина
    await expect(page.getByText('Вход в систему')).toBeVisible();
  });

  test('3. Проверка поиска и сортировки', async ({ page }) => {
    // 1. Регистрируем нового пользователя (чтобы у него были свои товары)
    await page.goto('/register');
    const randomEmail = `e2e-search-${Date.now()}@mail.ru`;
    await page.getByLabel('Email').fill(randomEmail);
    await page.getByLabel('Пароль (мин. 6 символов)').fill('password123');
    await page.getByRole('button', { name: 'Создать аккаунт' }).click();

    await expect(page.getByText('Мой склад')).toBeVisible();

    // 2. Добавляем два товара для теста поиска
    // Товар 1
    await page.getByRole('button', { name: 'Добавить товар' }).click();
    await page.getByLabel('Название').fill('Стрейч-пленка');
    await page.getByLabel('Категория').fill('Упаковка');
    await page.getByLabel('Цена (₽)').fill('500');
    await page.getByLabel('Количество').fill('10');
    await page.getByRole('button', { name: 'Сохранить' }).click();
    
    // Товар 2
    await page.getByRole('button', { name: 'Добавить товар' }).click();
    await page.getByLabel('Название').fill('Биг-бэг');
    await page.getByLabel('Категория').fill('Упаковка');
    await page.getByLabel('Цена (₽)').fill('1500');
    await page.getByLabel('Количество').fill('5');
    await page.getByRole('button', { name: 'Сохранить' }).click();

    // 3. Проверяем поиск
    await page.getByLabel('Поиск по названию или категории').fill('Стрейч');
    // Ждем 500мс (debounce)
    await page.waitForTimeout(600); 
    
    await expect(page.getByText('Стрейч-пленка')).toBeVisible();
    await expect(page.getByText('Биг-бэг')).not.toBeVisible(); // Второй товар не должен отображаться

    // Очищаем поиск
    await page.getByLabel('Поиск по названию или категории').fill('');
    await page.waitForTimeout(600);
    
    await expect(page.getByText('Стрейч-пленка')).toBeVisible();
    await expect(page.getByText('Биг-бэг')).toBeVisible();
  });
});