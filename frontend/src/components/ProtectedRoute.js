import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }){
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (user.authProvider === 'google' && user.roleSelected !== true) return <Navigate to="/auth/complete-profile" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
  //hey
}
