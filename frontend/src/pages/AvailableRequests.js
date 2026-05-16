import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function AvailableRequests({ onRequestCompleted }){
  const [donations, setDonations] = useState([]);
  const [pickupDate, setPickupDate] = useState('');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [urgencyChoice, setUrgencyChoice] = useState('No');
  const [acceptedQuantity, setAcceptedQuantity] = useState(0);
  const [consumerName, setConsumerName] = useState('');
  const [consumerPhone, setConsumerPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const { user } = useContext(AuthContext);
  
  useEffect(()=>{ fetchData(); }, []);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setUpdateTrigger(t => t + 1);
    }, 60000);
    return () => clearInterval(interval);
  }, []);
  const fetchData = async (dateFilter = pickupDate) => {
    const params = new URLSearchParams();
    if (dateFilter) params.set('pickupDate', dateFilter);
    const query = params.toString();
    const res = await api.get(`/donations${query ? `?${query}` : ''}`);
    setDonations(res.data);
  }
  const accept = (id, qty) => {
    const donation = donations.find(item => item._id === id);
    setSelectedDonation(donation || null);
    setUrgencyChoice('No');
    setAcceptedQuantity(qty || 1);
    setConsumerName(user?.name || '');
    setConsumerPhone(user?.phone || '');
    setPhoneError('');
  };

  const confirmAccept = async (id) => {
    const digits = consumerPhone.toString().replace(/\D/g, '');
    if (digits.length !== 10) {
      setPhoneError('Enter Valid Number');
      return;
    }
    const payload = { urgencyStatus: urgencyChoice === 'Yes' ? 'Yes' : 'No', acceptedQuantity: acceptedQuantity, consumerName: consumerName, consumerPhone: consumerPhone };
    try {
      await api.post(`/donations/${id}/accept`, payload);
      setSelectedDonation(null);
      setPhoneError('');
      fetchData();
      if (onRequestCompleted) onRequestCompleted();
    } catch (err) {
      console.error(err);
      alert('Failed to accept request');
    }
  };

  const cancelAccept = () => { setSelectedDonation(null); setUrgencyChoice('No'); setPhoneError(''); };
  const formatDateTime = (value) => value ? new Date(value).toLocaleString() : '-';

  const getHoursRemaining = (expiryTime) => {
    const now = new Date();
    const expiry = new Date(expiryTime);
    const diffMs = expiry.getTime() - now.getTime();
    const hours = diffMs / (1000 * 60 * 60);
    return Math.max(0, parseFloat(hours.toFixed(1)));
  };

  const getExpiryColor = (hoursRemaining) => {
    return hoursRemaining > 2 ? '#17806d' : '#b42318';
  };

  const applyDateFilter = () => {
    fetchData(pickupDate);
  };

  const clearDateFilter = () => {
    setPickupDate('');
    fetchData('');
  };

  return (
    <div>
      <h2>Available Requests</h2>
      <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <label>Filter by Date</label>
        <input
          type="date"
          value={pickupDate}
          onChange={e => setPickupDate(e.target.value)}
        />
        <button type="button" onClick={applyDateFilter}>Apply</button>
        <button type="button" onClick={clearDateFilter}>Clear</button>
      </div>
      <table>
        <thead><tr><th>Donor</th><th>Food</th><th>Qty</th><th>Location</th><th>Start Time</th><th>Expiry Time</th><th>Expiry (Hours)</th><th>Action</th></tr></thead>
        <tbody>
          {donations.map(d=> (
            <tr key={d._id}>
              <td>
                <div style={{ fontWeight: '600' }}>{d.donorName || d.donor?.name}</div>
                <div style={{ fontSize: '0.9rem', color: '#333' }}>{d.donorPhone || (d.donor && d.donor.phone) || ''}</div>
              </td>
              <td>{d.foodType}</td>
              <td>{d.remainingQuantity ?? d.quantity}</td>
              <td>{d.location}</td>
              <td>
                {formatDateTime(d.pickupTime)}
              </td>
              <td>{formatDateTime(d.expiryTime)}</td>
              <td style={{ fontWeight: '700', color: getExpiryColor(getHoursRemaining(d.expiryTime)) }}>
                {getHoursRemaining(d.expiryTime)} hrs
              </td>
              <td>
                <button onClick={()=>accept(d._id, d.remainingQuantity ?? d.quantity)}>Accept</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedDonation && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          zIndex: 1000,
        }} onClick={cancelAccept}>
          <div
            style={{
              width: '100%',
              maxWidth: '620px',
              background: '#fff',
              borderRadius: '20px',
              boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
              padding: '28px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0 }}>Accept Request</h3>
                <div style={{ color: '#5f6f76', marginTop: '6px' }}>{selectedDonation.foodType} in {selectedDonation.location}</div>
              </div>
              <button onClick={cancelAccept}>Close</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px' }}>Qty</label>
                <input
                  type="number"
                  min={1}
                  max={selectedDonation.remainingQuantity ?? selectedDonation.quantity}
                  value={acceptedQuantity}
                  onChange={e=>setAcceptedQuantity(Number(e.target.value))}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px' }}>Your Name</label>
                <input
                  type="text"
                  value={consumerName}
                  onChange={e=>setConsumerName(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px' }}>Your Phone</label>
                <input
                  type="tel"
                  value={consumerPhone}
                  onChange={e => {
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setConsumerPhone(digitsOnly);
                    setPhoneError('');
                  }}
                  onInvalid={e => e.target.setCustomValidity('Enter Valid Number')}
                  onInput={e => e.target.setCustomValidity('')}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  inputMode="numeric"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px' }}>High Urgency?</label>
                <select value={urgencyChoice} onChange={e=>setUrgencyChoice(e.target.value)} style={{ width: '100%', boxSizing: 'border-box' }}>
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>

            {phoneError && <div style={{ color: '#b42318', fontSize: '0.9rem', marginTop: '12px' }}>{phoneError}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
              <button onClick={cancelAccept}>Cancel</button>
              <button onClick={()=>confirmAccept(selectedDonation._id)}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
