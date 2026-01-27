import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const getInitialCart = () => {
        try {
            const saved = localStorage.getItem('cart');
            return saved ? JSON.parse(saved) : [];
        } catch (err) {
            console.error("Error reading recycle bin, resetting...", err);
            return []; 
        }
    };

    
    const [cart, setCart] = useState(() => {
        const initial = getInitialCart();
        return Array.isArray(initial) ? initial : [];
    });
    
    const [token, setToken] = useState(localStorage.getItem('token') || '');

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product) => {
        setCart((prev) => [...prev, product]);
    };

    const login = (newToken) => {
        setToken(newToken);
        localStorage.setItem('token', newToken);
    };

    const logout = () => {
        setToken('');
        localStorage.removeItem('token');
        setCart([]); 
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, token, login, logout }}>
            {children}
        </CartContext.Provider>
    );
};