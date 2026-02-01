from flask import Flask, jsonify, request
from flask_cors import CORS
from models import db, Product, User, Order
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity

app = Flask(__name__)
CORS(app)


app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///supermarket.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'super-secret-key'

db.init_app(app)
jwt = JWTManager(app)


def create_tables():
    with app.app_context():
        db.create_all()
        if not Product.query.first():
            db.session.add(Product(name="Milk", category="Dairy", price=5.90, image="milk.jpg"))
            db.session.add(Product(name="Bread", category="Bakery", price=7.50, image="bread.jpg"))
            db.session.commit()

@app.route('/')
def home():
    return jsonify({"message": "Server is running!"})

@app.route('/products')
def get_products():
    products = Product.query.all()
    output = []
    for p in products:
        output.append({'id': p.id, 'name': p.name, 'price': p.price, 'category': p.category})
    return jsonify({'products': output})

@app.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    if User.query.filter_by(username=username).first():
        return jsonify({"msg": "User already exists"}), 400

    hashed_password = generate_password_hash(password)
    new_user = User(username=username, password=hashed_password)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"msg": "User registered successfully!"}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username).first()

    if user and check_password_hash(user.password, password):
        token = create_access_token(identity=str(user.id))
        return jsonify({"token": token, "username": username}), 200

    return jsonify({"msg": "Bad username or password"}), 401

@app.route('/checkout', methods=['POST'])
@jwt_required()
def checkout():
    current_user_id = get_jwt_identity()
    data = request.json
    cart = data.get('cart', [])
    
    total_price = sum(item['price'] for item in cart)
    
    new_order = Order(user_id=current_user_id, total_price=total_price)
    db.session.add(new_order)
    db.session.commit()
    
    return jsonify({"msg": "Purchase successful!", "order_id": new_order.id}), 200

if __name__ == '__main__':
    create_tables()
    app.run(debug=True, port=5000, host='0.0.0.0')