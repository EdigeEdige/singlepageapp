# 🚀 Инструкция по развертыванию

## Локальная разработка

### 1. Клонирование репозитория
```bash
git clone https://github.com/YOUR_USERNAME/car-parts-management.git
cd car-parts-management
```

### 2. Установка зависимостей
```bash
npm install
```

### 3. Запуск в режиме разработки
```bash
npm run dev
```

### 4. Открытие в браузере
Перейдите по адресу: http://localhost:5173

## Развертывание на GitHub Pages

### 1. Установка gh-pages
```bash
npm install --save-dev gh-pages
```

### 2. Обновление package.json
Добавьте в scripts:
```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

### 3. Развертывание
```bash
npm run deploy
```

## Развертывание на Vercel

### 1. Установка Vercel CLI
```bash
npm install -g vercel
```

### 2. Развертывание
```bash
vercel
```

## Развертывание на Netlify

### 1. Сборка проекта
```bash
npm run build
```

### 2. Загрузка папки dist
Загрузите содержимое папки `dist` на Netlify

## Переменные окружения

Создайте файл `.env` для настройки:
```env
VITE_APP_TITLE=Car Parts Management System
VITE_API_URL=http://localhost:3000/api
```

## Требования к серверу

- Node.js 16+
- npm или yarn
- Современный браузер с поддержкой ES6+
