import { Link, Route, Routes } from 'react-router-dom';
import { RequireRole, useAuth } from './auth.jsx';
import Browse from './pages/Browse.jsx';
import ListingDetail from './pages/ListingDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VendorDashboard from './pages/VendorDashboard.jsx';
import MyReservations from './pages/MyReservations.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">Evergreen</Link>
        <nav>
          <Link to="/">Browse</Link>
          {user && user.role === 'VENDOR' && <Link to="/vendor">My shop</Link>}
          {user && user.role === 'BUYER' && <Link to="/reservations">My reservations</Link>}
          {user && user.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
          {user ? (
            <button className="link" onClick={logout}>Log out ({user.name})</button>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Browse />} />
          <Route path="/listings/:id" element={<ListingDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/vendor" element={<RequireRole role="VENDOR"><VendorDashboard /></RequireRole>} />
          <Route path="/reservations" element={<RequireRole role="BUYER"><MyReservations /></RequireRole>} />
          <Route path="/admin" element={<RequireRole role="ADMIN"><Admin /></RequireRole>} />
          <Route path="*" element={<p className="note">Page not found.</p>} />
        </Routes>
      </main>
      <footer className="foot">Evergreen: less food waste, less hunger. Pay at pickup.</footer>
    </>
  );
}
