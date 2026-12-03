import { useEffect, useState } from 'react';
import { CATEGORIES, day, money } from '../api.js';
import { useAuth } from '../auth.jsx';

const EMPTY = { title: '', category: 'Vegetables', type: 'EDIBLE', quantity: 1, unit: 'kg', price: 0, bestBefore: '', area: '', imageUrl: '' };

export default function VendorDashboard() {
  const { call } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [mine, setMine] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [showCancelled, setShowCancelled] = useState(false);
  const [error, setError] = useState('');
  const visibleIncoming = incoming.filter((r) => showCancelled || r.status !== 'CANCELLED');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const load = async () => {
    try {
      setMine(await call('/listings/mine'));
      setIncoming(await call('/reservations/incoming'));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const post = async (e) => {
    e.preventDefault();
    setError('');
    const body = {
      title: form.title,
      category: form.category,
      type: form.type,
      quantity: Number(form.quantity),
      unit: form.unit,
      price: Number(form.price),
      area: form.area,
    };
    if (form.bestBefore) body.bestBefore = new Date(form.bestBefore).toISOString();
    if (form.imageUrl.trim()) body.imageUrl = form.imageUrl.trim();
    try {
      await call('/listings', { method: 'POST', body });
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    setError('');
    try {
      await call('/listings/' + id, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const move = async (id, status) => {
    setError('');
    try {
      await call('/reservations/' + id, { method: 'PATCH', body: { status } });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="head">
        <h1>My shop</h1>
        <button className="secondary" onClick={load}>Refresh</button>
      </div>
      {error && <p className="error">{error}</p>}

      <h2>Post a listing</h2>
      <form onSubmit={post} className="form wide">
        <label>Title<input value={form.title} onChange={set('title')} required minLength={2} /></label>
        <label>Type
          <select value={form.type} onChange={set('type')}>
            <option value="EDIBLE">Imperfect but safe (edible)</option>
            <option value="COMPOST">Compost (not for eating)</option>
          </select>
        </label>
        <label>Category
          <select value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Quantity<input type="number" min="1" value={form.quantity} onChange={set('quantity')} required /></label>
        <label>Unit (kg, bunch, bag)<input value={form.unit} onChange={set('unit')} required /></label>
        <label>Price in KES (0 is free)<input type="number" min="0" value={form.price} onChange={set('price')} required /></label>
        {form.type === 'EDIBLE' && (
          <label>Best before (required for food)<input type="date" value={form.bestBefore} onChange={set('bestBefore')} required /></label>
        )}
        <label>Area<input value={form.area} onChange={set('area')} placeholder="e.g. Kisumu" required /></label>
        <label>Image link (optional)<input type="url" value={form.imageUrl} onChange={set('imageUrl')} /></label>
        <button type="submit">Post listing</button>
      </form>

      <h2>My listings</h2>
      {mine.length === 0 && <p className="note">No listings yet.</p>}
      <ul className="rows">
        {mine.map((l) => (
          <li key={l.id}>
            <span><strong>{l.title}</strong> &middot; {l.quantity} {l.unit} left &middot; {money(l.price)}
              {l.bestBefore ? ' \u00b7 best before ' + day(l.bestBefore) : ''}</span>
            <button className="danger" onClick={() => remove(l.id)}>Remove</button>
          </li>
        ))}
      </ul>

      <h2>Reservations for my listings</h2>
      <label className="check">
        <input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} /> Show cancelled
      </label>
      {visibleIncoming.length === 0 && <p className="note">Nothing reserved yet.</p>}
      <ul className="rows">
        {visibleIncoming.map((r) => (
          <li key={r.id}>
            <span>
              <strong>{r.listing.title}</strong> &middot; {r.quantity} {r.listing.unit} for {r.buyer.name}
              {r.buyer.phone ? ' (' + r.buyer.phone + ')' : ''} &middot; <em>{r.status}</em>
              {r.rating ? ' \u00b7 rated ' + r.rating.stars + '/5' : ''}
            </span>
            {r.status === 'PENDING' && <button onClick={() => move(r.id, 'CONFIRMED')}>Confirm</button>}
            {r.status === 'CONFIRMED' && <button onClick={() => move(r.id, 'COLLECTED')}>Mark collected</button>}
          </li>
        ))}
      </ul>
    </>
  );
}
