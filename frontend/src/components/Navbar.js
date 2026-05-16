import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar(){
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  const fallbackAvatar = (
    <div style={{
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#dbe7e4',
      color: '#0f5c52',
      fontWeight: 700,
      fontSize: '1rem',
      flexShrink: 0,
    }} aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 21a8 8 0 10-16 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2"/>
      </svg>
    </div>
  );

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/">FoodDonation</Link>
      </div>
      <div className="nav-right">
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'User avatar'}
                  referrerPolicy="no-referrer"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid rgba(15, 92, 82, 0.15)',
                    flexShrink: 0,
                  }}
                />
              ) : fallbackAvatar}
              <span>{user.name} ({user.role})</span>
            </div>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
