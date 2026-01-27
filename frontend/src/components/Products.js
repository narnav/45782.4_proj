import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { CartContext } from '../CartContext';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [filter, setFilter] = useState('All'); 
    const { addToCart } = useContext(CartContext);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get('http://localhost:5000/products');
                setProducts(response.data.products);
            } catch (error) {
                console.error("Error fetching products", error);
            }
        };
        fetchProducts();
    }, []);

    
    const handleAddToCart = (product) => {
        addToCart(product);
        alert(`${product.name} added to cart! 🛒`);
    };

   
    const filteredProducts = filter === 'All' 
        ? products 
        : products.filter(p => p.category === filter);

    return (
        <div className="container mt-4">
            <h2 className="mb-4">Fresh Products</h2>
            
            {}
            <div className="btn-group mb-4">
                <button className={`btn btn-${filter === 'All' ? 'primary' : 'outline-primary'}`} onClick={() => setFilter('All')}>All</button>
                <button className={`btn btn-${filter === 'Dairy' ? 'primary' : 'outline-primary'}`} onClick={() => setFilter('Dairy')}>Dairy</button>
                <button className={`btn btn-${filter === 'Bakery' ? 'primary' : 'outline-primary'}`} onClick={() => setFilter('Bakery')}>Bakery</button>
                <button className={`btn btn-${filter === 'Vegetables' ? 'primary' : 'outline-primary'}`} onClick={() => setFilter('Vegetables')}>Vegetables</button>
            </div>

            <div className="row">
                {filteredProducts.map(product => (
                    <div className="col-md-4 mb-4" key={product.id}>
                        <div className="card h-100 shadow-sm">
                            {}
                            <div style={{height: '200px', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#6c757d'}}>
                                {product.name.charAt(0)}
                            </div>
                            <div className="card-body">
                                <h5 className="card-title">{product.name}</h5>
                                <p className="badge bg-secondary">{product.category}</p>
                                <p className="card-text fw-bold fs-4">${product.price}</p>
                                <button className="btn btn-success w-100" onClick={() => handleAddToCart(product)}>
                                    Add to Cart 🛒
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Products;