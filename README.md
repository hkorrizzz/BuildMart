# BuildMart — Интернет-магазин строительных материалов

Full-stack проект: React (Vite) фронтенд + NestJS REST API + PostgreSQL + Redis.

## Стек (Вариант 2)

| Слой | Технология |
|------|-----------|
| Backend | NestJS (Node.js LTS), TypeScript |
| СУБД | PostgreSQL 15 |
| ORM | TypeORM (миграции) |
| Кэш | Redis 7 |
| Аутентификация | JWT + bcrypt |
| Документация | Swagger / OpenAPI |
| Контейнеризация | Docker (multi-stage), docker-compose |

## Структура репозитория

```
.
├── BuildMart/        # Фронтенд (React + Vite)
└── backend/          # Бэкенд (NestJS)
    ├── src/
    │   ├── auth/         # JWT-аутентификация, RBAC
    │   ├── cache/        # Redis-кэш каталога
    │   ├── cart/         # Корзина + промокод
    │   ├── products/     # Каталог (поиск, фильтры, сортировка, пагинация)
    │   ├── entities/     # TypeORM-сущности
    │   ├── migrations/   # Миграции БД
    │   └── seed.ts       # Наполнение БД тестовыми данными
    ├── Dockerfile
    └── docker-compose.yml
```

## Быстрый старт (локально)

### Требования
- Node.js 20+ (LTS)
- Docker Desktop

### 1. Клонировать репозиторий
```bash
git clone https://github.com/hkorrizzz/BuildMart.git
cd BuildMart/backend
```

### 2. Создать `.env`
Скопируй `.env.example` в `.env`:
```bash
cp .env.example .env
```

### 3. Поднять всё через Docker Compose
```bash
docker compose up --build
```

Поднимется три сервиса: `shop_app` (NestJS), `shop_postgres` (PostgreSQL), `shop_redis` (Redis). Данные БД и Redis сохраняются в именованных volume'ах.

### 4. Применить миграции и залить seed (один раз)
В отдельном терминале, из папки `backend`:
```bash
docker compose up -d postgres
npm install
npm run migration:run
npx ts-node src/seed.ts
```

> ⚠️ Для миграций/seed с хоста используется `localhost:5433` (порт, проброшенный из Docker наружу). Внутри Docker приложение ходит на `postgres:5432`.

### 5. Открыть API
- **Swagger UI:** http://localhost:3000/api/docs
- **Каталог:** http://localhost:3000/api/products

## Environment Variables

Все переменные лежат в `backend/.env` (шаблон — `backend/.env.example`).

| Переменная | Описание | Пример |
|-----------|----------|--------|
| `NODE_ENV` | Режим работы | `development` |
| `PORT` | Порт приложения | `3000` |
| `DB_HOST` | Хост PostgreSQL (внутри Docker — имя сервиса) | `postgres` |
| `DB_PORT` | Порт PostgreSQL | `5432` |
| `DB_USER` | Пользователь БД | `shop_user` |
| `DB_PASSWORD` | Пароль БД | `shop_password` |
| `DB_NAME` | Имя БД | `shop_db` |
| `REDIS_HOST` | Хост Redis (внутри Docker — имя сервиса) | `redis` |
| `REDIS_PORT` | Порт Redis | `6379` |
| `JWT_SECRET` | Секрет подписи JWT | `super_secret_key_for_buildmart` |
| `JWT_EXPIRES_IN` | Время жизни токена | `7d` |

## API Endpoints

### Auth
| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/api/auth/register` | Регистрация (email, password) |
| POST | `/api/auth/login` | Вход, возвращает `access_token` |

### Products
| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| GET | `/api/products` | public | Каталог с `page`, `limit`, `search`, `min_price`, `max_price`, `min_rating`, `sort_by`, `order` |
| GET | `/api/products/:id` | public | Товар по ID |
| DELETE | `/api/products/:id` | **admin** | Удалить товар (инвалидирует кэш) |

### Cart (требует `Authorization: Bearer <token>`)
| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/api/cart` | Корзина текущего пользователя |
| POST | `/api/cart/items` | Добавить товар (`product_id`, `quantity`) |
| PATCH | `/api/cart/items/:id` | Изменить количество |
| DELETE | `/api/cart/items/:id` | Удалить позицию |
| POST | `/api/cart/apply-promo` | Применить промокод (`SAVE10` — 10%) |

## Тестовые данные (после seed)

- **Админ:** `admin@buildmart.com` / `admin123`
- **Промокод:** `SAVE10` (скидка 10%)
- **Товары:** 6 позиций (Paint, Plywood, Cement, Lumber, Bricks, Steel I-Beams)

## Кэширование

`GET /api/products` кэшируется в Redis:
- Ключ: `products:<md5 от нормализованных query-параметров>`
- TTL: 60 секунд
- Инвалидация: при `DELETE /api/products/:id` сбрасываются все ключи `products:*`

## Git Flow

- `main` — стабильные релизы
- `dev` — интеграционная ветка
- `feature/*` — разработка фич (auth, cart, cache, swagger, readme)
- Коммиты в формате Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`)

## Ссылки

- **Swagger:** http://localhost:3000/api/docs
- **Репозиторий:** https://github.com/hkorrizzz/BuildMart