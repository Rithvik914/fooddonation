import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function CompletedDeliveries({ refreshToken = 0 }){
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCompletedDeliveries = async () => {
    setLoading(true);
    try {
      const res = await api.get('/requests/accepted');
      setDonations(res.data);
    } catch (err) {
      console.error(err);
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{ fetchCompletedDeliveries(); }, [refreshToken]);

  const formatDateTime = (value) => value ? new Date(value).toLocaleString() : '-';

  return (
    <div>
      <h2 style={{ marginBottom: '16px' }}>Accepted Requests</h2>
      {loading ? (
        <div>Loading accepted requests...</div>
      ) : donations.length === 0 ? (
        <div style={{ color: '#5f6f76' }}>No accepted requests yet.</div>
      ) : (
        <div style={{ display: 'grid', gap: '14px' }}>
          {donations.map(d => (
            <div key={d._id} style={{ border: '1px solid #d8e4e1', borderRadius: '16px', padding: '16px', background: '#fff', boxShadow: '0 8px 20px rgba(14, 87, 78, 0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{d.donorName || d.donor?.name || '-'}</div>
                  <div style={{ color: '#5f6f76', marginTop: '2px' }}>{d.donorPhone || d.donor?.phone || '-'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#17806d', fontWeight: 700 }}>{formatDateTime(d.acceptedAt || d.updatedAt)}</div>
                  {(() => {
                    const volunteerName = d.assignedVolunteerName || d.assignedVolunteer?.name || '-';
                    const volunteerAvatar = d.assignedVolunteer?.avatarUrl;
                    const initials = (volunteerName && volunteerName !== '-') ? volunteerName.split(' ').map(n=>n[0]).slice(0,2).join('') : '-';
                    return (
                      <div style={{ color: '#5f6f76', marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
                        {volunteerAvatar ? (
                          <img src={volunteerAvatar} alt="avatar" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#e6f3f0', color: '#0b6b5a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{initials}</div>
                        )}
                        <div>Volunteer: {volunteerName}</div>
                      </div>
                    );
                  })()}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginTop: '14px' }}>
                <div><span style={{ color: '#5f6f76' }}>Food Quantity: </span>{d.quantity}{d.unit ? ` ${d.unit}` : ''}</div>
                <div><span style={{ color: '#5f6f76' }}>Location: </span>{d.location || '-'}</div>
                <div><span style={{ color: '#5f6f76' }}>Status: </span>{String(d.status).toLowerCase()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
