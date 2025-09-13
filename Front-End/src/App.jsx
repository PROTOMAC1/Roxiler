import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StoreList from './pages/StoreList';
import AdminDashboard from './pages/AdminDashboard';
import UpdatePassword from './pages/UpdatePassword';
import OwnerDashboard from './pages/OwnerDashboard';
import { getToken, getRole, removeAuth } from './utils/auth';
import styles from './App.module.css'; // ✅ changed to CSS Module
import Home from './pages/Home';

export default function App() {
  const logged = getToken();
  const role = getRole();

  function logout() {
    removeAuth();
    window.location.href = '/';
  }

  return (
    <BrowserRouter>
      <nav className={styles.navbar}>
        <div className={styles.logo}>⭐ Ratings MVP</div>
        <div className={styles.links}>
          <Link to="/">Home</Link>
          {!logged && <Link to="/login">Login</Link>}
          {!logged && <Link to="/signup">Signup</Link>}
          {logged && role === 'user' && <Link to="/stores">Stores</Link>}
          {logged && role === 'admin' && <Link to="/admin">Admin</Link>}
          {logged && role === 'owner' && <Link to="/owner">Owner</Link>}
          {logged && <Link to="/update-password">Update Password</Link>}
          {logged && (
            <button onClick={logout} className={styles.logoutBtn}>
              Logout
            </button>
          )}
        </div>
      </nav>

      <div className={styles.pageContent}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/stores" element={<StoreList />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/owner" element={<OwnerDashboard />} />
          <Route path="/update-password" element={<UpdatePassword />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
