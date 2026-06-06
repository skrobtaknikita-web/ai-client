# AI Services Client

React SPA для работы с AI сервисами через REST API.

## Сервисы

- **ChatterBlast** — чат-бот с анимацией печатной машинки
- **DreamWeaver** — генератор изображений с прогресс-баром и polling
- **MindReader** — распознавание объектов с bounding box overlay

## Быстрый старт

```bash
npm install --legacy-peer-deps
npm run build
```

Или для разработки:

```bash
npm install --legacy-peer-deps
NODE_OPTIONS=--openssl-legacy-provider npm start
```

> **Примечание:** если используется Node.js 17+, при `npm start` может понадобиться:
> ```bash
> NODE_OPTIONS=--openssl-legacy-provider npm start
> ```

## Конфигурация

API сервер задан в `src/api/index.js`:
```js
const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';
```

API токен вводится пользователем при первом открытии приложения и сохраняется в `localStorage`.

## Структура проекта

```
src/
  api/index.js            — все API вызовы
  components/
    ErrorBanner.js        — отображение ошибок (400, 401, 403, 503)
    Navbar.js             — навигация
    TokenModal.js         — модальное окно ввода токена
  pages/
    HomePage.js           — список сервисов (алфавитный порядок)
    ChatterBlastPage.js   — чат-бот
    DreamWeaverPage.js    — генерация изображений
    MindReaderPage.js     — распознавание объектов
  App.js                  — маршрутизация
  index.css               — стили
  index.js                — точка входа
```
