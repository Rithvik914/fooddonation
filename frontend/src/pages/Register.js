import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../services/authService';

export default function Register(){
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'donor', location: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try{
      await registerApi(form);
      navigate('/login');
    }catch(err){ 
      setError(err.response?.data?.message || 'Register failed');
    }finally{
      setLoading(false);
    }
  }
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
        <h2 style={{ textAlign: 'center', marginBottom: '32px', color: '#1a1a1a' }}>Register</h2>
        
        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#333' }}>Full Name</label>
            <input 
              type="text"
              name="name" 
              placeholder="Your name" 
              value={form.name} 
              onChange={onChange}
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
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#333' }}>Email</label>
            <input 
              type="email"
              name="email" 
              placeholder="your@email.com" 
              value={form.email} 
              onChange={onChange}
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
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#333' }}>Password</label>
            <input 
              type="password" 
              name="password"
              placeholder="••••••••" 
              value={form.password} 
              onChange={onChange}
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
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#333' }}>I am a</label>
            <select 
              name="role" 
              value={form.role} 
              onChange={onChange}
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid #d0d0d0',
                borderRadius: '8px',
                fontSize: '14px',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
                background: '#fff'
              }}
            >
              <option value="donor">Donor</option>
              <option value="volunteer">Consumer/Volunteer</option>
            </select>
          </div>
          
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#333' }}>Location (City)</label>
            <input 
              type="text"
              name="location" 
              placeholder="Your city" 
              value={form.location} 
              onChange={onChange}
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
              marginBottom: '16px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.background = '#0f5c52')}
            onMouseLeave={(e) => !loading && (e.target.style.background = '#17806d')}
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '14px', color: '#666' }}>
          Already have an account? <Link to="/login" style={{ color: '#17806d', textDecoration: 'none', fontWeight: 600 }}>Login here</Link>
        </div>
      </div>
    </div>
  );
}
