import React, { useState } from 'react';
import AvailableRequests from './AvailableRequests';
import CompletedDeliveries from './CompletedDeliveries';

export default function VolunteerDashboard(){
  const [activeView, setActiveView] = useState('available');
  const [acceptedRefreshToken, setAcceptedRefreshToken] = useState(0);

  const cardBase = {
    flex: '1 1 260px',
    padding: '18px 20px',
    borderRadius: '18px',
    border: '1px solid #d8e4e1',
    background: '#ffffff',
    boxShadow: '0 8px 24px rgba(14, 87, 78, 0.08)',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
    textAlign: 'left',
  };

  const activeCard = {
    borderColor: '#17806d',
    boxShadow: '0 14px 32px rgba(23, 128, 109, 0.16)',
    transform: 'translateY(-2px)',
  };

  const showAvailableRequests = () => {
    setActiveView('available');
  };

  const showAcceptedRequests = () => {
    setActiveView('accepted');
    setAcceptedRefreshToken((value) => value + 1);
  };

  const handleRequestCompleted = () => {
    setAcceptedRefreshToken((value) => value + 1);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '18px' }}>Volunteer Dashboard</h2>
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <button
          type="button"
          onClick={showAvailableRequests}
          style={{ ...cardBase, ...(activeView === 'available' ? activeCard : {}) }}
          onMouseEnter={(e) => {
            if (activeView !== 'available') e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            if (activeView !== 'available') e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>Available Requests</div>
          <div style={{ color: '#5f6f76' }}>Open and manage incoming donation requests.</div>
        </button>

        <button
          type="button"
          onClick={showAcceptedRequests}
          style={{ ...cardBase, ...(activeView === 'accepted' ? activeCard : {}) }}
          onMouseEnter={(e) => {
            if (activeView !== 'accepted') e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            if (activeView !== 'accepted') e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>Accepted Requests</div>
          <div style={{ color: '#5f6f76' }}>Review requests that you have accepted.</div>
        </button>
      </div>

      <div style={{ borderRadius: '20px', background: '#fff', padding: '18px', boxShadow: '0 10px 30px rgba(14, 87, 78, 0.08)' }}>
        {activeView === 'available' ? (
          <AvailableRequests onRequestCompleted={handleRequestCompleted} />
        ) : (
          <CompletedDeliveries refreshToken={acceptedRefreshToken} />
        )}
      </div>
    </div>
  );
}
