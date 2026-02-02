Instructions to run locally (without Docker)

Prerequisites:
    Python 3.10+     (Warning - SQLachemy is NOT compatible with 3.14
                      Use 3.12.10 instead (with pyenv), until updates catch up)
    Node.js 18+

Backend:
    cd backend
    python -m venv venv
    source venv/bin/activate (Windows: venv\Scripts\activate)
    pip install -r requirements.txt
    python app.py
The backend will start at http://localhost:5000 and seed the database quickart.db on first run.

Frontend:
    cd frontend
    npm install
For Vite dev server with default API URL: set env VITE_API_URL=http://localhost:5000 (optional; default already set in code fallback)
    npm start
The frontend will start at http://localhost:3000



Instructions to run with Docker

Ensure Docker and docker-compose are installed.
From project root (where docker-compose.yml resides):
    docker-compose up --build
Backend at http://localhost:5000, Frontend at http://localhost:3000
The backend seeds on first launch if quickart.db is empty.
NOTE - initial auto-created containers must be deleted and recreated from the uploaded images (use same ports as mentioned here)



Example API Requests (Postman-like)

Register:
POST /register
Body: { "name":"John", "email":"john@example.com", "password":"password123", "address":"123 Road" }

Login:
POST /login
Body: { "email":"john@example.com", "password":"password123" }
Response includes access_token

Browse:
GET /categories
GET /products?category_id=1&search=ap&sort=price

Profile:
PATCH /profile
Headers: Authorization: Bearer <token>
Body: { "name":"John Doe", "address":"New Address" }

Cart:
POST /cart/items
Headers: Authorization
Body: { "product_id": 1, "quantity": 2 }
GET /cart
Headers: Authorization
PATCH /cart/items/:id
Headers: Authorization
Body: { "quantity": 4 }
DELETE /cart/items/:id
Headers: Authorization
DELETE /cart
Headers: Authorization
POST /cart/checkout
Headers: Authorization

Orders:
GET /orders
Headers: Authorization
If user: returns own orders; If admin: returns all orders with user details

Admin-only:
POST /categories
Headers: Authorization (admin token)
Body: { "name": "Bakery" }
PUT /categories/:id
Headers: Authorization (admin)
Body: { "name": "Fresh Bakery" }
DELETE /categories/:id
Headers: Authorization (admin)
POST /products
Headers: Authorization (admin)
Body: { "name":"Bagel", "category_id":3, "price":1.5, "stock_quantity":100 }
PUT /products/:id
Headers: Authorization (admin)
Body: { "price":1.75 }
DELETE /products/:id
Headers: Authorization (admin)
PATCH /products/:id/stock
Headers: Authorization (admin)
Body: { "stock_quantity": 80 }
GET /users
Headers: Authorization (admin)
PATCH /users/:id
Headers: Authorization (admin)
Body: { "name":"Updated", "balance": 500.0, "role": "admin" }
PATCH /orders/:id
Headers: Authorization (admin)
Body: { "status": "cancelled" }



Notes and rationale

Authentication uses JWT access tokens only (no refresh tokens).
Rate limiting via Flask-Limiter: global defaults plus per-route limits on login/register enforced inline.
Logging: requests and responses logged to console and rotating file logs/app.log.
Input validation with Marshmallow on all endpoints.
Virtual wallet balance deducted at checkout; stock decremented per purchase.
Frontend uses Redux Toolkit with async thunks and Axios; minimal UI for core flows.
No excluded features implemented (no emails, payments, discounts, wishlist, pagination, uploads, etc.).

Not-quiteproudly "made" with OpenAI/gpt-5
