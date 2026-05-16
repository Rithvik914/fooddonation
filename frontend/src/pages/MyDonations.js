import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function MyDonations({ refreshToken = 0 }){
  const [donations, setDonations] = useState([]);
  useEffect(()=>{ fetchData(); }, [refreshToken]);
  const fetchData = async () => {
    const res = await api.get('/donations');
    setDonations(res.data);
  }
  return (
    <div>
      <h2>My Donations</h2>
      <table>
        <thead><tr><th>Food</th><th>Quantity</th><th>Priority</th><th>Status</th><th>Volunteer</th></tr></thead>
        <tbody>
          {donations.map(d=> {
            const volunteerName = d.assignedVolunteerName || d.assignedVolunteer?.name || '—';
            const volunteerAvatar = d.assignedVolunteer?.avatarUrl;
            const initials = (volunteerName && volunteerName !== '—') ? volunteerName.split(' ').map(n=>n[0]).slice(0,2).join('') : '—';
            const quantityLabel = d.status === 'Available' && d.remainingQuantity !== undefined && d.remainingQuantity !== null && d.remainingQuantity !== d.quantity
              ? `${d.quantity}${d.unit ? ` ${d.unit}` : ''} (${d.remainingQuantity} left)`
              : `${d.quantity}${d.unit ? ` ${d.unit}` : ''}`;
            return (
              <tr key={d._id}>
                <td>{d.foodType}</td>
                <td>{quantityLabel}</td>
                <td>{d.priority}</td>
                <td>{d.status}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {volunteerAvatar ? (
                      <img src={volunteerAvatar} alt="avatar" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#e6f3f0', color: '#0b6b5a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{initials}</div>
                    )}
                    <span>{volunteerName}</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
