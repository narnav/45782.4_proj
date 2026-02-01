import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Login from './components/Login';
import Products from './components/Products';
import Cart from './components/Cart';
import { CartProvider } from './CartContext'; 
import './index.css';

function App() {
  return (
    <CartProvider>
      <Router>
        <div className="App">
          <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
            <div className="container">
              <Link className="navbar-brand" to="/">🏪 Supermarket</Link>
              <div className="navbar-nav ms-auto">
                <Link className="nav-link" to="/">Products</Link>
                <Link className="nav-link" to="/cart">Cart 🛒</Link>
                <Link className="nav-link" to="/login">Login</Link>
              </div>
            </div>
          </nav>

          <Routes>
            <Route path="/" element={<Products />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </div>
      </Router>
    </CartProvider>
  );
}

export default App;