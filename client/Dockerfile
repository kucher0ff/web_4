# --- Этап 1: Сборка ---
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
# Собираем проект (создается папка dist)
RUN npm run build

# --- Этап 2: Раздача через Nginx ---
FROM nginx:alpine

# Копируем собранные файлы из первого этапа в папку Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Копируем кастомный конфиг Nginx (создадим его ниже)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]