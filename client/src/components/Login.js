import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Hit our Node.js backend
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                username,
                password
            });

            // Save the token to local storage so we can use it for uploads later!
            localStorage.setItem('hospitalToken', response.data.token);
            
            // Redirect to the Dashboard
            navigate('/dashboard');
        } catch (err) {
            setError('Invalid credentials. Please try again.');
            console.error("Login failed:", err);
        }
    };

    return (
        <div className="login-container" style={{ textAlign: 'center', marginTop: '50px' }}>
            <h2>Hospital Admin Portal</h2>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', width: '300px', margin: '0 auto' }}>
                <input 
                    type="text" 
                    placeholder="Username" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    style={{ margin: '10px 0', padding: '10px' }}
                    required 
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    style={{ margin: '10px 0', padding: '10px' }}
                    required 
                />
                {error && <p style={{ color: 'red' }}>{error}</p>}
                <button type="submit" style={{ padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}>
                    Secure Login
                </button>
            </form>
        </div>
    );
};

export default Login;