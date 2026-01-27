import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../CartContext';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    
    const navigate = useNavigate();
    const { login } = useContext(CartContext);

    const handleAuth = async () => {
        try {
            
            if (isRegister) {
                
                await axios.post('http://localhost:5000/register', { username, password });
                
                
                const loginResponse = await axios.post('http://localhost:5000/login', { username, password });
                
                
                login(loginResponse.data.token);
                alert("Registration successful! Logging you in... 🚀");
                navigate('/');
            } 
            else {
                
                const response = await axios.post('http://localhost:5000/login', { username, password });
                login(response.data.token);
                alert("Welcome back! 👋");
                navigate('/');
            }
        } catch (error) {
            console.error(error);
            alert("Error: " + (error.response?.data?.msg || "Connection refused. Check backend."));
        }
    };

    return (
        <div className="container mt-5" style={{ maxWidth: '400px' }}>
            <div className="card p-4 shadow-sm">
                <h3 className="text-center mb-3">{isRegister ? 'Register' : 'Login'}</h3>
                <input 
                    className="form-control mb-2"
                    placeholder="Username" 
                    value={username}
                    onChange={e => setUsername(e.target.value)} 
                />
                <input 
                    className="form-control mb-3"
                    type="password"
                    placeholder="Password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)} 
                />
                <button className="btn btn-primary w-100" onClick={handleAuth}>
                    {isRegister ? 'Register & Auto-Login' : 'Login'}
                </button>
                <button 
                    className="btn btn-link w-100 mt-2" 
                    onClick={() => setIsRegister(!isRegister)}
                >
                    {isRegister ? 'Switch to Login' : 'Switch to Register'}
                </button>
            </div>
        </div>
    );
};

export default Login;