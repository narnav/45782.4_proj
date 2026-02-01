import logging
import time

from flask import Flask, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

from app.config import Config

db = SQLAlchemy()
app = Flask(__name__)
app.config.from_object(Config)

db.init_app(app)
CORS(
    app,
    origins=app.config["FRONTEND_URLS"],
    supports_credentials=True,
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
)


def register_logging(app):
    logger = logging.getLogger("supermarket")

    @app.before_request
    def log_request():
        logger.info("request %s %s", request.method, request.path)

    @app.after_request
    def log_response(response):
        logger.info("response %s %s %s", request.method, request.path, response.status)
        return response


def wait_for_db(retries=10, delay=1.5):
    for _ in range(retries):
        try:
            with db.engine.connect():
                return
        except Exception:
            time.sleep(delay)
    raise RuntimeError("Database not ready after retries")


def seed_categories(force=False):
    from werkzeug.security import generate_password_hash

    from app.models import Category, Product, User

    if Category.query.count() == 0:
        defaults = [
            "milk",
            "meat",
            "fruits&vegs",
            "dairy",
            "snacks",
            "spices",
            "bread",
            "pasta&rice",
            "frozen food",
            "personal care",
        ]
        for name in defaults:
            db.session.add(Category(name=name))
        db.session.commit()

    if Product.query.count() > 0 and not force:
        return

    def cat(name):
        return Category.query.filter_by(name=name).first()

    products = [
        {
            "name": "Low-Fat Milk 1L",
            "description": "Light and smooth for everyday use.",
            "price": 2.49,
            "image_url": "/images/products/milk-2.jpg",
            "category": cat("milk"),
        },
        {
            "name": "Chicken Breast 1kg",
            "description": "Lean chicken breast, perfect for grilling.",
            "price": 9.49,
            "image_url": "/images/products/chicken-breast.jpg",
            "category": cat("meat"),
        },
        {
            "name": "Beef Mince 500g",
            "description": "Juicy mince for burgers and sauces.",
            "price": 6.99,
            "image_url": "/images/products/beef-mince.jpg",
            "category": cat("meat"),
        },
        {
            "name": "Fresh Strawberries",
            "description": "Sweet strawberries, hand-picked.",
            "price": 3.79,
            "image_url": "/images/products/strawberries.jpg",
            "category": cat("fruits&vegs"),
        },
        {
            "name": "Bananas Bunch",
            "description": "Ripe bananas, full of flavor.",
            "price": 2.19,
            "image_url": "/images/products/bananas.jpg",
            "category": cat("fruits&vegs"),
        },
        {
            "name": "Greek Yogurt",
            "description": "Thick, creamy yogurt.",
            "price": 2.99,
            "image_url": "/images/products/greek-yogurt.jpg",
            "category": cat("dairy"),
        },
        {
            "name": "Cheddar Cheese",
            "description": "Mature cheddar, rich taste.",
            "price": 4.29,
            "image_url": "/images/products/cheddar-cheese.jpg",
            "category": cat("dairy"),
        },
        {
            "name": "Potato Chips",
            "description": "Crispy and lightly salted.",
            "price": 2.49,
            "image_url": "/images/products/potato-chips.jpg",
            "category": cat("snacks"),
        },
        {
            "name": "Chocolate Cookies",
            "description": "Crunchy cookies with chocolate chunks.",
            "price": 3.59,
            "image_url": "/images/products/chocolate-cookies.jpg",
            "category": cat("snacks"),
        },
        {
            "name": "Cinnamon",
            "description": "Warm, aromatic spice.",
            "price": 1.99,
            "image_url": "/images/products/cinnamon.jpg",
            "category": cat("spices"),
        },
        {
            "name": "Black Pepper",
            "description": "Freshly ground pepper.",
            "price": 2.39,
            "image_url": "/images/products/black-pepper.jpg",
            "category": cat("spices"),
        },
        {
            "name": "Sourdough Bread",
            "description": "Crusty loaf with a soft center.",
            "price": 4.59,
            "image_url": "/images/products/sourdough-bread.jpg",
            "category": cat("bread"),
        },
        {
            "name": "Whole Wheat Bread",
            "description": "Soft and hearty slices.",
            "price": 3.29,
            "image_url": "/images/products/wheat-bread.jpg",
            "category": cat("bread"),
        },
        {
            "name": "Basmati Rice 1kg",
            "description": "Fragrant long-grain rice.",
            "price": 5.25,
            "image_url": "/images/products/basmati-rice.jpg",
            "category": cat("pasta&rice"),
        },
        {
            "name": "Penne Pasta",
            "description": "Perfect for creamy sauces.",
            "price": 2.79,
            "image_url": "/images/products/penne-pasta.jpg",
            "category": cat("pasta&rice"),
        },
        {
            "name": "Frozen Peas",
            "description": "Quick and easy veggies.",
            "price": 2.29,
            "image_url": "/images/products/frozen-peas.jpg",
            "category": cat("frozen food"),
        },
        {
            "name": "Frozen Pizza",
            "description": "Cheese pizza ready in minutes.",
            "price": 6.49,
            "image_url": "/images/products/frozen-pizza.jpg",
            "category": cat("frozen food"),
        },
        {
            "name": "Mint Toothpaste",
            "description": "Fresh breath, gentle care.",
            "price": 2.99,
            "image_url": "/images/products/toothpaste.jpg",
            "category": cat("personal care"),
        },
        {
            "name": "Herbal Shampoo",
            "description": "Soft and clean hair daily.",
            "price": 5.49,
            "image_url": "/images/products/shampoo.jpg",
            "category": cat("personal care"),
        },
    ]

    for item in products:
        if not item["category"]:
            continue
        db.session.add(
            Product(
                name=item["name"],
                description=item["description"],
                price=item["price"],
                image_url=item["image_url"],
                category_id=item["category"].id,
                is_active=True,
            )
        )
    db.session.commit()

    if not User.query.filter_by(email="admin@mail.com").first():
        admin = User(
            email="admin@mail.com",
            password_hash=generate_password_hash("123456"),
            role="admin",
        )
        db.session.add(admin)
        db.session.commit()


register_logging(app)

with app.app_context():
    if app.config["INIT_DB"]:
        wait_for_db()
        # Ensure models are registered before creating tables.
        from app import models 
        db.create_all()
        seed_categories(force=app.config["FORCE_SEED"])

# Import routes so decorators run and register endpoints.
from app.routes import admin, auth, cart, categories, orders, products
