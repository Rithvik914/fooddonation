import React, { useState } from 'react';
import AddDonation from './AddDonation';
import MyDonations from './MyDonations';

export default function DonorDashboard(){
  const [activeView, setActiveView] = useState('my-donations');
  const [refreshToken, setRefreshToken] = useState(0);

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

  const showAddDonation = () => {
    setActiveView('add');
  };

  const showMyDonations = () => {
    setActiveView('my-donations');
    setRefreshToken(v => v + 1);
  };

  const handleDonationAdded = () => {
    showMyDonations();
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '18px' }}>Donor Dashboard</h2>
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <button
          type="button"
          onClick={showAddDonation}
          style={{ ...cardBase, ...(activeView === 'add' ? activeCard : {}) }}
          onMouseEnter={(e) => {
            if (activeView !== 'add') e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            if (activeView !== 'add') e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>Add Donation</div>
          <div style={{ color: '#5f6f76' }}>Create a new food donation request.</div>
        </button>

        <button
          type="button"
          onClick={showMyDonations}
          style={{ ...cardBase, ...(activeView === 'my-donations' ? activeCard : {}) }}
          onMouseEnter={(e) => {
            if (activeView !== 'my-donations') e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            if (activeView !== 'my-donations') e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>My Donations</div>
          <div style={{ color: '#5f6f76' }}>View all your active donations.</div>
        </button>
      </div>

      <div style={{ borderRadius: '20px', background: '#fff', padding: '18px', boxShadow: '0 10px 30px rgba(14, 87, 78, 0.08)' }}>
        {activeView === 'add' ? (
          <AddDonation onDonationAdded={handleDonationAdded} />
        ) : (
          <MyDonations refreshToken={refreshToken} />
        )}
      </div>
    </div>
  );
}
