import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, CATEGORIES, day, money } from '../api.js';

export default function Browse() {
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    if (type) qs.set('type', type);
    if (category) qs.set('category', category);
    if (area.trim()) qs.set('area', area.trim());
    api('/listings?' + qs.toString())
      .then(setListings)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [type, category, area, tick]);

  return (
    <>
      <h1>Good food and good scraps, close to you</h1>
      <p className="lead">Vendors list produce that looks imperfect but is still safe to eat, plus scraps that make great compost.</p>
      <div className="filters">
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Type">
          <option value="">All types</option>
          <option value="EDIBLE">Imperfect but safe</option>
          <option value="COMPOST">Compost (not for eating)</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Area, e.g. Kisumu" aria-label="Area" />
        <button className="secondary" onClick={() => setTick(tick + 1)}>Refresh</button>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="note">Loading...</p>}
      {!loading && !error && listings.length === 0 && <p className="note">Nothing matches yet. Try clearing a filter.</p>}
      <div className="grid">
        {listings.map((l) => (
          <Link to={'/listings/' + l.id} key={l.id} className="card">
            <span className={l.type === 'EDIBLE' ? 'badge good' : 'badge compost'}>
              {l.type === 'EDIBLE' ? 'Imperfect but safe' : 'Not for eating'}
            </span>
            <h3>{l.title}</h3>
            <p>{l.quantity} {l.unit} left &middot; {money(l.price)}</p>
            {l.bestBefore && <p className="small">Best before {day(l.bestBefore)}</p>}
            <p className="small">{l.area} &middot; {l.vendor.name}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
