import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import DonorDashboard from './pages/DonorDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AddDonation from './pages/AddDonation';
import MyDonations from './pages/MyDonations';
import AvailableRequests from './pages/AvailableRequests';
import CompletedDeliveries from './pages/CompletedDeliveries';
import AuthSuccess from './pages/AuthSuccess';
import CompleteGoogleProfile from './pages/CompleteGoogleProfile';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/complete-profile" element={<CompleteGoogleProfile />} />

          <Route path="/donor" element={<ProtectedRoute role="donor"><DonorDashboard/></ProtectedRoute>} />
          <Route path="/donor/add" element={<ProtectedRoute role="donor"><AddDonation/></ProtectedRoute>} />
          <Route path="/donor/my-donations" element={<ProtectedRoute role="donor"><MyDonations/></ProtectedRoute>} />

          <Route path="/volunteer" element={<ProtectedRoute role="volunteer"><VolunteerDashboard/></ProtectedRoute>} />
          <Route path="/volunteer/available" element={<ProtectedRoute role="volunteer"><AvailableRequests/></ProtectedRoute>} />
          <Route path="/volunteer/accepted" element={<ProtectedRoute role="volunteer"><CompletedDeliveries/></ProtectedRoute>} />
          <Route path="/volunteer/completed" element={<ProtectedRoute role="volunteer"><CompletedDeliveries/></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard/></ProtectedRoute>} />
          <Route path="/auth/success" element={<AuthSuccess/>} />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
