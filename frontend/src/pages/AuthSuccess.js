import React, { useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function AuthSuccess(){
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const token = q.get('token');
    if (!token) {
      navigate('/login');
      return;
    }
    // set token for subsequent API calls
    localStorage.setItem('token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    api.get('/auth/me').then(res => {
      login(res.data, token);
      if (res.data.authProvider === 'google' && res.data.roleSelected !== true) navigate('/auth/complete-profile');
      else if (res.data.role === 'donor') navigate('/donor');
      else if (res.data.role === 'volunteer') navigate('/volunteer');
      else if (res.data.role === 'admin') navigate('/admin');
      else navigate('/');
    }).catch(() => navigate('/login'));
  }, []);

  return <p>Signing you in…</p>;
}
