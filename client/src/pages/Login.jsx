import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const session = await api('/auth/login', { method: 'POST', body: { email, password } });
      login(session);
      navigate(session.user.role === 'VENDOR' ? '/vendor' : session.user.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <h1>Log in</h1>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Log in</button>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
