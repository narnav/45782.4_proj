import logging
from flask import Flask, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager
#from flask_bcrypt import Bcrypt
#from flask_limiter import Limiter
#from flask_limiter.util import get_remote_address
from models import db, User, Category, Product, CartItem
from utils.logging import setup_logging
from routes.auth import auth_bp#, bcrypt as route_bcrypt
from routes.categories import categories_bp
from routes.products import products_bp
from routes.cart import cart_bp
from routes.orders import orders_bp
from routes.admin import admin_bp
from config import Config
 
from extensions import bcrypt, limiter
 
def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
 
    setup_logging(app.config["LOG_FILE"])
    logging.info("Starting QuicKart backend")
 
    CORS(app, origins=app.config["CORS_ORIGINS"], supports_credentials=True)
 
    db.init_app(app)
    jwt = JWTManager(app)
#    bcrypt = Bcrypt(app)
#    route_bcrypt.init_app(app)
 
#    limiter = Limiter(
#        get_remote_address,
#        app=app,
#        default_limits=[app.config["RATELIMIT_DEFAULT"]],
#        storage_uri=app.config["RATELIMIT_STORAGE_URI"]
#    )
 
    bcrypt.init_app(app)
    limiter.init_app(app)
#        app,
#        default_limits=[app.config["RATELIMIT_DEFAULT"]],
#        storage_uri=app.config["RATELIMIT_STORAGE_URI"],
#    )
 
    @app.before_request
    def log_request():
        logging.info(f"{request.remote_addr} {request.method} {request.path}")
 
    @app.after_request
    def log_response(response):
        logging.info(f"Response {response.status_code} for {request.method} {request.path}")
        return response
 
    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(categories_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(cart_bp)
    app.register_blueprint(orders_bp)
    app.register_blueprint(admin_bp)
 
    with app.app_context():
        db.create_all()
        seed_data()
 
    return app
 
def seed_data():
    # Only seed if no users yet
    if User.query.count() > 0:
        return
    from flask_bcrypt import Bcrypt
    b = Bcrypt()
 
    admins = [
        {"name": "Alice Admin", "email": "alice.admin@example.com", "password": "admin123", "balance": 1000.0, "role": "admin"},
        {"name": "Bob Admin", "email": "bob.admin@example.com", "password": "admin123", "balance": 1000.0, "role": "admin"},
    ]
    users = [
        {"name": "Charlie User", "email": "charlie@example.com", "password": "password123", "balance": 150.0},
        {"name": "Dana User", "email": "dana@example.com", "password": "password123", "balance": 80.0},
        {"name": "Evan User", "email": "evan@example.com", "password": "password123", "balance": 200.0},
        {"name": "Fiona User", "email": "fiona@example.com", "password": "password123", "balance": 300.0},
        {"name": "George User", "email": "george@example.com", "password": "password123", "balance": 50.0},
    ]
 
    created_users = []
    for u in admins + users:
        pw_hash = b.generate_password_hash(u["password"]).decode("utf-8")
        user = User(
            name=u["name"],
            email=u["email"],
            password_hash=pw_hash,
            address="123 Main St",
            balance=u.get("balance", 0.0),
            role=u.get("role", "user"),
        )
        db.session.add(user)
        created_users.append(user)
    # Categories
    cat_fruits = Category(name="Fruits")
    cat_veggies = Category(name="Vegetables")
    cat_dairy = Category(name="Dairy")
    db.session.add_all([cat_fruits, cat_veggies, cat_dairy])
    db.session.flush()
 
    products = [
        {"name": "Apple", "category_id": cat_fruits.id, "price": 0.99, "stock_quantity": 200, "image_url": "", "description": "Fresh red apples"},
        {"name": "Banana", "category_id": cat_fruits.id, "price": 0.59, "stock_quantity": 250, "image_url": "", "description": "Sweet bananas"},
        {"name": "Orange", "category_id": cat_fruits.id, "price": 0.79, "stock_quantity": 180, "image_url": "", "description": "Citrus oranges"},
        {"name": "Carrot", "category_id": cat_veggies.id, "price": 0.45, "stock_quantity": 300, "image_url": "", "description": "Crunchy carrots"},
        {"name": "Broccoli", "category_id": cat_veggies.id, "price": 1.50, "stock_quantity": 150, "image_url": "", "description": "Green broccoli"},
        {"name": "Spinach", "category_id": cat_veggies.id, "price": 1.20, "stock_quantity": 180, "image_url": "", "description": "Leafy spinach"},
        {"name": "Milk 1L", "category_id": cat_dairy.id, "price": 1.99, "stock_quantity": 120, "image_url": "", "description": "Whole milk"},
        {"name": "Cheddar Cheese", "category_id": cat_dairy.id, "price": 3.49, "stock_quantity": 90, "image_url": "", "description": "Aged cheddar"},
        {"name": "Yogurt", "category_id": cat_dairy.id, "price": 0.99, "stock_quantity": 200, "image_url": "", "description": "Plain yogurt"},
        {"name": "Butter", "category_id": cat_dairy.id, "price": 2.49, "stock_quantity": 100, "image_url": "", "description": "Creamy butter"},
        {"name": "Strawberries", "category_id": cat_fruits.id, "price": 2.99, "stock_quantity": 140, "image_url": "", "description": "Fresh berries"},
        {"name": "Lettuce", "category_id": cat_veggies.id, "price": 1.10, "stock_quantity": 160, "image_url": "", "description": "Crisp lettuce"},
        {"name": "Blueberries", "category_id": cat_fruits.id, "price": 3.20, "stock_quantity": 100, "image_url": "", "description": "Blueberries"},
        {"name": "Cucumber", "category_id": cat_veggies.id, "price": 0.80, "stock_quantity": 190, "image_url": "", "description": "Fresh cucumber"},
        {"name": "Mozzarella", "category_id": cat_dairy.id, "price": 3.99, "stock_quantity": 80, "image_url": "", "description": "Soft mozzarella"},
    ]
    for p in products:
        db.session.add(Product(**p))
    db.session.flush()
 
    # Add some cart items for a couple users
    user1 = User.query.filter_by(email="charlie@example.com").first()
    user2 = User.query.filter_by(email="dana@example.com").first()
    apple = Product.query.filter_by(name="Apple").first()
    milk = Product.query.filter_by(name="Milk 1L").first()
    carrot = Product.query.filter_by(name="Carrot").first()
    db.session.add_all([
        CartItem(user_id=user1.id, product_id=apple.id, quantity=3),
        CartItem(user_id=user1.id, product_id=milk.id, quantity=2),
        CartItem(user_id=user2.id, product_id=carrot.id, quantity=5),
    ])
    db.session.commit()
 
if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=False)
