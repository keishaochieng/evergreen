import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', area: '', role: 'BUYER' });
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form };
    if (!body.phone.trim()) delete body.phone;
    if (!body.area.trim()) delete body.area;
    try {
      const session = await api('/auth/register', { method: 'POST', body });
      login(session);
      navigate(session.user.role === 'VENDOR' ? '/vendor' : '/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <h1>Create an account</h1>
      <label>I am a
        <select value={form.role} onChange={set('role')}>
          <option value="BUYER">Buyer</option>
          <option value="VENDOR">Vendor</option>
        </select>
      </label>
      <label>Name<input value={form.name} onChange={set('name')} required minLength={2} /></label>
      <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
      <label>Password (8+ characters)<input type="password" value={form.password} onChange={set('password')} required minLength={8} /></label>
      <label>Phone (for pickup)<input value={form.phone} onChange={set('phone')} /></label>
      <label>Area<input value={form.area} onChange={set('area')} placeholder="e.g. Kisumu" /></label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Register</button>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
