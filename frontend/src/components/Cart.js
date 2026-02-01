import React, { useContext } from 'react';
import { CartContext } from '../CartContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
    const { cart, token } = useContext(CartContext);
    const navigate = useNavigate();

    const totalPrice = cart.reduce((acc, item) => acc + item.price, 0);

    const handleCheckout = async () => {
        if (!token) {
            alert("Please login first!");
            navigate('/login');
            return;
        }
        try {
            const response = await axios.post('http://localhost:5000/checkout', 
                { cart: cart },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Success: " + response.data.msg);
        } catch (error) {
            alert("Checkout failed.");
        }
    };

    return (
        <div className="container mt-4">
            <h2>Shopping Cart ({cart.length})</h2>
            {cart.length === 0 ? <p>Empty</p> : (
                <div>
                    <ul className="list-group mb-3">
                        {cart.map((item, index) => (
                            <li key={index} className="list-group-item d-flex justify-content-between">
                                <span>{item.name}</span>
                                <span>${item.price}</span>
                            </li>
                        ))}
                    </ul>
                    <h4>Total: ${totalPrice.toFixed(2)}</h4>
                    <button className="btn btn-primary w-100" onClick={handleCheckout}>Checkout</button>
                </div>
            )}
        </div>
    );
};

export default Cart;