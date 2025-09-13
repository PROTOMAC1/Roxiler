import React, { useState } from 'react';
import axios from 'axios';
import styles from '../css/UpdatePassword.module.css';

// utility to get JWT token from localStorage
export function getToken() {
  return localStorage.getItem('token'); // adjust if you store differently
}

export default function UpdatePassword() {
  const [oldPassword, setOld] = useState('');
  const [newPassword, setNew] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();

    if (!oldPassword || !newPassword) {
      setMsg('Please fill both fields');
      return;
    }

    if (newPassword.length < 8) {
      setMsg('New password must be at least 8 characters');
      return;
    }

    setLoading(true);
    setMsg('');

    try {
      const res = await axios.post(
        '/api/user/update-password',
        { oldPassword, newPassword },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );

      setMsg(res.data.message);
      setOld('');
      setNew('');
    } catch (err) {
      console.log('Error updating password:', err.response?.data || err.message);
      setMsg(err.response?.data?.message || 'Error updating password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Update Password</h3>
      <form onSubmit={submit} className={styles.form}>
        <input
          type="password"
          placeholder="Old Password"
          value={oldPassword}
          onChange={e => setOld(e.target.value)}
          className={styles.input}
        />
        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={e => setNew(e.target.value)}
          className={styles.input}
        />
        <button type="submit" disabled={loading} className={styles.button}>
          {loading ? 'Updating...' : 'Update'}
        </button>
      </form>
      {msg && (
        <div
          className={`${styles.message} ${
            msg.toLowerCase().includes('error') ? styles.error : styles.success
          }`}
        >
          {msg}
        </div>
      )}
    </div>
  );
}
