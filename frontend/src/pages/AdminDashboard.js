import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminDashboard(){
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const [resD, resU] = await Promise.all([
        api.get('/donations'),
        api.get('/auth/users'),
      ]);
      setDonations(resD.data);
      setUsers(resU.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data');
    }
  };

  useEffect(()=>{ loadData(); }, []);

  const deleteDonation = async (id) => {
    if (!window.confirm('Delete this donation?')) return;
    await api.delete(`/donations/${id}`);
    setDonations(prev => prev.filter(donation => donation._id !== id));
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await api.delete(`/auth/users/${id}`);
    setUsers(prev => prev.filter(user => user._id !== id));
  };

  return (
    <div style={{ padding: '24px' }}>
      <h2>Admin Dashboard</h2>
      {error && <p style={{ color: '#b42318' }}>{error}</p>}
      <h3>All Users</h3>
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Location</th><th>Action</th></tr></thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.location || '-'}</td>
              <td>
                <button onClick={() => deleteUser(user._id)} disabled={user.role === 'admin' && user.email === 'dheerajdasari88@gmail.com'}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>All Donations</h3>
      <table>
        <thead><tr><th>Donor Name</th><th>Donor Phone</th><th>Location</th><th>Food</th><th>Quantity</th><th>Consumer Name</th><th>Consumer Phone</th><th>Volunteer</th><th>Priority (Marked by Consumer)</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {donations.map(d=>{
            const consumerMarked = d.urgencyMarked ? 'High Urgency' : 'Not Marked';
            const volunteerName = d.assignedVolunteerName || d.assignedVolunteer?.name || '-';
            const volunteerAvatar = d.assignedVolunteer?.avatarUrl;
            const initials = (volunteerName && volunteerName !== '-') ? volunteerName.split(' ').map(n=>n[0]).slice(0,2).join('') : '-';
            const quantityLabel = d.status === 'Available' && d.remainingQuantity !== undefined && d.remainingQuantity !== null && d.remainingQuantity !== d.quantity
              ? `${d.quantity}${d.unit ? ` ${d.unit}` : ''} (${d.remainingQuantity} left)`
              : `${d.quantity}${d.unit ? ` ${d.unit}` : ''}`;
            return (
              <tr key={d._id}>
                <td>{d.donorName || '-'}</td>
                <td>{d.donorPhone || '-'}</td>
                <td>{d.location || '-'}</td>
                <td>{d.foodType}</td>
                <td>{quantityLabel}</td>
                <td>{d.consumerName || '-'}</td>
                <td>{d.consumerPhone || '-'}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {volunteerAvatar ? (
                      <img src={volunteerAvatar} alt="avatar" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#e6f3f0', color: '#0b6b5a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{initials}</div>
                    )}
                    <span>{volunteerName}</span>
                  </div>
                </td>
                <td>{consumerMarked}</td>
                <td>{d.status}</td>
                <td><button onClick={() => deleteDonation(d._id)}>Delete</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
