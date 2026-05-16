import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function CompleteGoogleProfile() {
  const { user, login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const chooseRole = async (role) => {
    try {
      setLoading(true);
      setError('');
      const res = await api.put('/auth/google/role', { role });
      login(res.data.user, res.data.token);
      navigate(role === 'volunteer' ? '/volunteer' : '/donor');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your role');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: 16, background: '#f5f5f5' }}>
      <div style={{ width: '100%', maxWidth: 520, background: '#fff', borderRadius: 20, padding: 32, boxShadow: '0 10px 40px rgba(14, 87, 78, 0.1)' }}>
        <h2 style={{ marginTop: 0, marginBottom: 8 }}>Choose your role</h2>
        <p style={{ marginTop: 0, color: '#5f6f76', lineHeight: 1.5 }}>
          Google sign-in is connected, but we still need to know whether this account should act as a donor or a volunteer.
        </p>
        {error && <p style={{ color: '#b42318' }}>{error}</p>}
        <div style={{ display: 'grid', gap: 12, marginTop: 20 }}>
          <button disabled={loading} onClick={() => chooseRole('donor')} style={{ padding: '14px 16px', borderRadius: 12, border: '1px solid #17806d', background: '#17806d', color: '#fff', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer' }}>Continue as Donor</button>
          <button disabled={loading} onClick={() => chooseRole('volunteer')} style={{ padding: '14px 16px', borderRadius: 12, border: '1px solid #d8e4e1', background: '#fff', color: '#0f172a', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer' }}>Continue as Volunteer</button>
        </div>
      </div>
    </div>
  );
}