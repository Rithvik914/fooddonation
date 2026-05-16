import React, { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function AddDonation({ onDonationAdded }){
  const [form, setForm] = useState({ foodType: '', quantity: 0, unit: '', location: '', pickupTime: '', expiryTime: '', donorName: '', donorPhone: '' });
  const [msg, setMsg] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const locRef = useRef();
  const pickupRef = useRef();
  const expiryRef = useRef();
  const donorPhoneRef = useRef();
  const [suggestions, setSuggestions] = useState([]);
  const debounceRef = useRef();

  function toDatetimeLocal(date) {
    const off = date.getTimezoneOffset();
    const d = new Date(date.getTime() - off * 60000);
    return d.toISOString().slice(0,16);
  }

  useEffect(()=>{
    const key = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
    if (!key) return; // no key provided
    // load script if not present
    if (!window.google && !document.getElementById('gmaps-script')){
      const s = document.createElement('script');
      s.id = 'gmaps-script';
      s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
      s.async = true;
      s.onload = initAutocomplete;
      document.head.appendChild(s);
    } else {
      initAutocomplete();
    }

    function initAutocomplete(){
      if (!window.google || !locRef.current) return;
      try{
        const ac = new window.google.maps.places.Autocomplete(locRef.current, { types: ['address'] });
        ac.addListener('place_changed', ()=>{
          const place = ac.getPlace();
          if (place && place.formatted_address) setForm(f=>({ ...f, location: place.formatted_address }));
        });
      }catch(e){console.warn('Autocomplete init failed', e)}
    }
  },[]);

  useEffect(()=>{
    // prefill donor phone from user profile if available (don't prefill donor name)
    if (user) setForm(f=>({ ...f, donorPhone: user.phone || f.donorPhone }));
  }, [user]);

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onQuantityChange = e => {
    const v = e.target.value;
    setForm(f=>({ ...f, quantity: v === '' ? '' : Number(v) }));
  }

  const onPhoneChange = e => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setForm(f => ({ ...f, donorPhone: digitsOnly }));
    e.target.setCustomValidity('');
  }

  const onLocationChange = e => {
    const value = e.target.value;
    setForm(f=>({ ...f, location: value }));
    // if Google is available, let its autocomplete handle suggestions
    if (window.google) { setSuggestions([]); return; }
    // otherwise use Nominatim (OSM) for suggestions (debounced)
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value || value.length < 3) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async ()=>{
      try{
        const q = encodeURIComponent(value);
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${q}`;
        const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
        if (!res.ok) return setSuggestions([]);
        const data = await res.json();
        setSuggestions(data.map(d=>({ display: d.display_name }))); 
      }catch(err){ setSuggestions([]); }
    }, 300);
  }

  const chooseSuggestion = s => {
    setForm(f=>({ ...f, location: s.display }));
    setSuggestions([]);
  }
  const onSubmit = async (e) => {
    e.preventDefault();
    // Validate donor phone first so pattern failures show the requested message
    if ((form.donorPhone || '').length !== 10) {
      setMsg('Enter Vaild Number');
      if (donorPhoneRef.current) {
        donorPhoneRef.current.setCustomValidity('Enter Vaild Number');
        donorPhoneRef.current.reportValidity();
        donorPhoneRef.current.focus();
      }
      return;
    }
    // Let browser-required attributes validate first
    if (!e.target.checkValidity()) {
      setMsg('Please fill all required fields');
      return;
    }
    // Validate times: expiry should not be in the past and should be after pickup (if provided)
    try{
      if (form.expiryTime) {
        const expiry = new Date(form.expiryTime);
        const now = new Date();
        if (expiry.getTime() <= now.getTime()) {
          setMsg('Expiry time must be in the future');
          if (expiryRef.current) expiryRef.current.focus();
          return;
        }
        if (form.pickupTime) {
          const pickup = new Date(form.pickupTime);
          if (expiry.getTime() <= pickup.getTime()) {
            setMsg('Expiry time must be after pickup/start time');
            if (expiryRef.current) expiryRef.current.focus();
            return;
          }
        }
      }
      const res = await api.post('/donations', form);
      setMsg('Donation added');
      if (onDonationAdded) {
        setTimeout(() => onDonationAdded(), 500);
      } else {
        navigate('/donor/my-donations');
      }
    }catch(err){ setMsg('Error: '+(err.response?.data?.message||err.message)); }
  }

  return (
    <div>
      <h2>Add Donation</h2>
      <form onSubmit={onSubmit}>
        <label>Food Type</label>
        <input name="foodType" placeholder="Food Type" value={form.foodType} onChange={onChange} required />

        <label>Quantity</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input name="quantity" type="number" placeholder="Quantity" value={form.quantity} onChange={onQuantityChange} required style={{ flex: 1 }} />
          <select name="unit" value={form.unit} onChange={onChange} required style={{ width: 140 }}>
            <option value="">Unit</option>
            <option value="Pieces">Pieces</option>
            <option value="Packets">Packets</option>
            <option value="Litres">Litres</option>
          </select>
        </div>

        <label>Location</label>
        <div style={{ position: 'relative' }}>
          <input name="location" placeholder="Location" value={form.location} onChange={onLocationChange} ref={locRef} autoComplete="off" required />

          {suggestions.length > 0 && (
            <ul style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1000, listStyle: 'none', margin: 0, padding: '4px', border: '1px solid #ccc', background: '#fff', maxHeight: '200px', overflowY: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              {suggestions.map((s, i)=>(
                <li key={i} style={{ padding: '8px', cursor: 'pointer', borderBottom: '1px solid #eee' }} onClick={()=>chooseSuggestion(s)}>{s.display}</li>
              ))}
            </ul>
          )}
        </div>

        <label>Donor Name</label>
        <input name="donorName" value={form.donorName} onChange={onChange} required />

        <label>Donor Phone</label>
        <input
          name="donorPhone"
          type="tel"
          placeholder="Donor Phone"
          value={form.donorPhone}
          onChange={onPhoneChange}
          onInvalid={(e) => e.target.setCustomValidity('Enter Vaild Number')}
          onInput={(e) => e.target.setCustomValidity('')}
          required
          ref={donorPhoneRef}
          pattern="[0-9]{10}"
          maxLength={10}
        />
        <label>Start Date</label>
        <input name="pickupTime" ref={pickupRef} type="datetime-local" value={form.pickupTime} onChange={onChange} placeholder="Start Time" min={toDatetimeLocal(new Date())} />

        <label>Expiry Date</label>
        <input name="expiryTime" ref={expiryRef} type="datetime-local" value={form.expiryTime} onChange={onChange} placeholder="Expiry Time" min={toDatetimeLocal(new Date())} />
        <button type="submit">Add</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
