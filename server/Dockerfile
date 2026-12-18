# Используем официальный образ Node.js (версия 20 на базе Alpine — она легкая)
FROM node:20-alpine

# Устанавливаем рабочую директорию внутри контейнера
WORKDIR /app

# Копируем файлы с зависимостями
COPY package*.json ./
COPY prisma ./prisma/

# Устанавливаем ВСЕ зависимости (включая dev, так как нам нужен ts-node-dev или tsc)
RUN npm install

# Генерируем Prisma Client
RUN npx prisma generate

# Копируем весь остальной код
COPY . .

# Открываем порт (информативно)
EXPOSE 3001

# Команда для запуска (сначала применяем миграции, потом запускаем сервер)
CMD ["sh", "-c", "npx prisma migrate deploy && npm run dev"]