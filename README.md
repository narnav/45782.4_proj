## Supermarket System

Fullstack supermarket web app where users browse products by category, add to basket,
and checkout (no payment). Admins manage products and categories.

### Tech Stack
- Backend: Flask + SQLAlchemy
- Frontend: React (Vite) + TypeScript
- DB: Postgres
- Auth: JWT stored in HTTP-only cookies
- Orchestration: Docker Compose

### Roles
- Guest: browse categories/products only; add-to-cart redirects to login
- User: cart management, checkout, order history
- Admin: full user access + product/category CRUD

### Core Features
- Catalog with categories and product detail pages
- Cart add/update/remove/clear with totals
- Checkout creates an order and clears cart (mock card fields only)
- Auth: register/login/logout, role-based access control
- Admin panel for products and categories

### API Summary
Public
- GET `/api/categories`
- GET `/api/products` (query: page, page_size, category)
- GET `/api/products/:id` (uuid)

Auth
- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/me`

Cart
- GET `/api/cart`
- POST `/api/cart/items`
- PATCH `/api/cart/items/:id` (uuid)
- DELETE `/api/cart/items/:id` (uuid)
- DELETE `/api/cart`

Orders
- POST `/api/orders/checkout`
- GET `/api/orders`

Admin
- POST `/api/admin/products`
- PATCH `/api/admin/products/:id` (uuid)
- DELETE `/api/admin/products/:id` (uuid)
- POST `/api/admin/categories`
- PATCH `/api/admin/categories/:id` (uuid)
- DELETE `/api/admin/categories/:id` (uuid)

### Data Model
- User: id (uuid), email, password_hash, role, created_at
- Category: id (uuid), name, created_at
- Product: id (uuid), name, description, price, image_url, category_id, stock, is_active, created_at
- Cart: id (uuid), user_id, created_at
- CartItem: id (uuid), cart_id, product_id, quantity
- Order: id (uuid), user_id, total, created_at
- OrderItem: id (uuid), order_id, product_id, quantity, unit_price

### Configuration
See `.env.example` for required variables:
- DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
- JWT_SECRET, JWT_EXPIRES
- FRONTEND_URL, API_URL
- FORCE_SEED (set true to re-seed without wiping DB)


### Run with Docker
```bash
docker compose up --build
open Browser http://localhost:80
```

### Notes
- Database:
    - Seeded with default:
        - admin user: 
            - email: admin@mail.com
            - password: 123456
        - 10 predefined categories
        - 20 products
- Out of scope: payments
