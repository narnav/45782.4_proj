from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
import os
from dotenv import load_dotenv
load_dotenv()
from app.routes import products_bp, users_bp
from app.routes.auth import auth_bp 
from app.routes.cart import cart_bp 
from app.routes.orders import orders_bp 
from app.routes.payments import payments_bp 

app = Flask(__name__)

# =====   CORS  =====

CORS(
    app,
    origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    supports_credentials=True
)
# ===== הגדרות JWT =====
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")
app.config["JWT_TOKEN_LOCATION"] = ["headers", "cookies"]   
app.config["JWT_COOKIE_SECURE"] = False          
app.config["JWT_COOKIE_SAMESITE"] = "Lax"         
app.config["JWT_COOKIE_CSRF_PROTECT"] = False      

jwt = JWTManager(app)

app.register_blueprint(products_bp)
app.register_blueprint(users_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(cart_bp) 
app.register_blueprint(orders_bp)
app.register_blueprint(payments_bp)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
