import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginApi } from '../services/authService';
import { AuthContext } from '../context/AuthContext';

export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try{
      const res = await loginApi({ email, password });
      const user = res.data.user;
      login(user, res.data.token);
      if(user.role === 'donor') navigate('/donor');
      else if(user.role === 'volunteer') navigate('/volunteer');
      else if(user.role === 'admin') navigate('/admin');
      else navigate('/');
    }catch(err){
      setError(err.response?.data?.message || 'Login failed');
    }finally{
      setLoading(false);
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:5000/api/auth/google';
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: '#f5f5f5',
      padding: '16px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        background: '#ffffff',
        borderRadius: '20px',
        padding: '40px 32px',
        boxShadow: '0 10px 40px rgba(14, 87, 78, 0.1)'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '32px', color: '#1a1a1a' }}>Login</h2>
        
        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#333' }}>Email</label>
            <input 
              type="email"
              value={email} 
              onChange={e=>setEmail(e.target.value)} 
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #d0d0d0',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box',
                fontFamily: 'inherit'
              }}
              placeholder="your@email.com"
            />
          </div>
          
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#333' }}>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e=>setPassword(e.target.value)} 
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #d0d0d0',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box',
                fontFamily: 'inherit'
              }}
              placeholder="••••••••"
            />
          </div>

          {error && <p style={{ color: '#b42318', fontSize: '14px', marginBottom: '16px', textAlign: 'center' }}>{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              background: loading ? '#ccc' : '#17806d',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              marginBottom: '12px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.background = '#0f5c52')}
            onMouseLeave={(e) => !loading && (e.target.style.background = '#17806d')}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <button 
          type="button" 
          onClick={handleGoogleLogin}
          style={{
            width: '100%',
            padding: '12px',
            background: '#fff',
            color: '#333',
            border: '1px solid #d0d0d0',
            borderRadius: '8px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: '20px',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.target.style.borderColor = '#17806d';
            e.target.style.background = '#f9f9f9';
          }}
          onMouseLeave={(e) => {
            e.target.style.borderColor = '#d0d0d0';
            e.target.style.background = '#fff';
          }}
        >
          Sign in with Google
        </button>

        <div style={{ textAlign: 'center', fontSize: '14px', color: '#666' }}>
          Don't have an account? <Link to="/register" style={{ color: '#17806d', textDecoration: 'none', fontWeight: 600 }}>Register here</Link>
        </div>
      </div>
    </div>
  );
}
