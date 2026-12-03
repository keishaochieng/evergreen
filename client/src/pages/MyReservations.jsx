import { useEffect, useState } from 'react';
import { money } from '../api.js';
import { useAuth } from '../auth.jsx';

function RateForm({ onRate }) {
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  return (
    <form
      className="inline"
      onSubmit={(e) => {
        e.preventDefault();
        onRate(Number(stars), comment);
      }}
    >
      <label>Rate the vendor
        <select value={stars} onChange={(e) => setStars(e.target.value)}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
        </select>
      </label>
      <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Comment (optional)" maxLength={300} />
      <button type="submit">Send rating</button>
    </form>
  );
}

export default function MyReservations() {
  const { call } = useAuth();
  const [items, setItems] = useState([]);
  const [showCancelled, setShowCancelled] = useState(false);
  const [error, setError] = useState('');
  const visible = items.filter((r) => showCancelled || r.status !== 'CANCELLED');

  const load = () => call('/reservations/mine').then(setItems).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    setError('');
    try {
      await call('/reservations/' + id, { method: 'PATCH', body: { status: 'CANCELLED' } });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const rate = async (id, stars, comment) => {
    setError('');
    const body = { stars };
    if (comment.trim()) body.comment = comment.trim();
    try {
      await call('/reservations/' + id + '/rating', { method: 'POST', body });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="head">
        <h1>My reservations</h1>
        <button className="secondary" onClick={load}>Refresh</button>
      </div>
      {error && <p className="error">{error}</p>}
      <label className="check">
        <input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} /> Show cancelled
      </label>
      {visible.length === 0 && <p className="note">No active reservations.</p>}
      <ul className="rows tall">
        {visible.map((r) => (
          <li key={r.id}>
            <div>
              <strong>{r.listing.title}</strong> &middot; {r.quantity} {r.listing.unit} &middot; {money(r.listing.price)} each &middot; <em>{r.status}</em>
              <p className="small">
                Pick up from {r.listing.vendor.name} in {r.listing.area}
                {r.listing.vendor.phone ? ', phone ' + r.listing.vendor.phone : ''}. Pay at pickup.
              </p>
              {r.rating && <p className="small">You rated this pickup {r.rating.stars}/5.</p>}
              {r.status === 'COLLECTED' && !r.rating && <RateForm onRate={(stars, comment) => rate(r.id, stars, comment)} />}
            </div>
            {(r.status === 'PENDING' || r.status === 'CONFIRMED') && (
              <button className="danger" onClick={() => cancel(r.id)}>Cancel</button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
