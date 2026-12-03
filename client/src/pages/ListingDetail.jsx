import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, day, money } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function ListingDetail() {
  const { id } = useParams();
  const { user, call } = useAuth();
  const [listing, setListing] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const load = () =>
    api('/listings/' + id).then(setListing).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [id]);

  const reserve = async (e) => {
    e.preventDefault();
    setError('');
    setDone('');
    try {
      await call('/reservations', { method: 'POST', body: { listingId: Number(id), quantity: Number(quantity) } });
      setDone('Reserved! The vendor will confirm. Pay at pickup. See My reservations for their phone number.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (error && !listing) return <p className="error">{error}</p>;
  if (!listing) return <p className="note">Loading...</p>;
  const rating = listing.vendorRating;

  return (
    <article className="detail">
      <Link to="/">&larr; Back to browse</Link>
      <div className="tag">
        <span className={listing.type === 'EDIBLE' ? 'badge good' : 'badge compost'}>
          {listing.type === 'EDIBLE' ? 'Imperfect but safe' : 'Not for eating'}
        </span>
      </div>
      <h1>{listing.title}</h1>
      {listing.imageUrl && <img src={listing.imageUrl} alt={listing.title} className="photo" />}
      <p>{listing.quantity} {listing.unit} left &middot; {money(listing.price)} per {listing.unit}</p>
      <p>Category: {listing.category} &middot; Area: {listing.area}</p>
      {listing.bestBefore && <p>Best before: {day(listing.bestBefore)}</p>}
      <p>
        Vendor: {listing.vendor.name}{' '}
        {rating.count > 0 ? '(' + rating.average + ' / 5 from ' + rating.count + (rating.count === 1 ? ' rating)' : ' ratings)') : '(no ratings yet)'}
      </p>
      {listing.type === 'EDIBLE' ? (
        <p className="note">Check the item and the best-before date when you collect it.</p>
      ) : (
        <p className="note">Compost only. Please do not eat this.</p>
      )}

      {user && user.role === 'BUYER' && (
        <form onSubmit={reserve} className="inline">
          <label>
            How many {listing.unit}?
            <input type="number" min="1" max={listing.quantity} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </label>
          <button type="submit">Reserve</button>
        </form>
      )}
      {!user && <p><Link to="/login">Log in</Link> or <Link to="/register">register</Link> as a buyer to reserve.</p>}
      {user && user.role !== 'BUYER' && <p className="note">Only buyers can reserve.</p>}
      {done && <p className="ok">{done}</p>}
      {error && <p className="error">{error}</p>}
    </article>
  );
}
