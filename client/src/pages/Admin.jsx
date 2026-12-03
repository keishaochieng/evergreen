import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';

export default function Admin() {
  const { call } = useAuth();
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setListings(await call('/admin/listings'));
      setReservations(await call('/admin/reservations'));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    setError('');
    try {
      await call('/listings/' + id, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="head">
        <h1>Admin</h1>
        <button className="secondary" onClick={load}>Refresh</button>
      </div>
      {error && <p className="error">{error}</p>}
      <h2>All listings</h2>
      <ul className="rows">
        {listings.map((l) => (
          <li key={l.id}>
            <span><strong>{l.title}</strong> &middot; {l.type} &middot; {l.quantity} {l.unit} &middot; by {l.vendor.name} &middot; <em>{l.status}</em></span>
            {l.status === 'ACTIVE' && <button className="danger" onClick={() => remove(l.id)}>Remove</button>}
          </li>
        ))}
      </ul>
      <h2>All reservations</h2>
      <ul className="rows">
        {reservations.map((r) => (
          <li key={r.id}>
            <span>#{r.id} &middot; {r.listing.title} &middot; {r.quantity} for {r.buyer.name} &middot; <em>{r.status}</em></span>
          </li>
        ))}
      </ul>
    </>
  );
}
