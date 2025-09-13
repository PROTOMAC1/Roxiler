import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getToken } from '../utils/auth';
import styles from '../css/StoreList.module.css';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');

  async function load() {
    try {
      const res = await axios.get(
        '/api/stores' + (q ? `?q=${encodeURIComponent(q)}` : ''),
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      setStores(res.data);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error fetching stores');
    }
  }

  useEffect(() => { load(); }, []);

  async function rate(storeId, value) {
    try {
      await axios.post(
        `/api/stores/${storeId}/rate`,
        { rating: value },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      setMsg('Rating saved');
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error saving rating');
    }
  }

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Stores</h3>

      {/* Search bar */}
      <div className={styles.searchBar}>
        <input
          className={styles.searchInput}
          placeholder="Search by store name or address"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <button onClick={load} className={styles.searchButton}>Search</button>
        <button onClick={() => { setQ(''); load(); }} className={styles.clearButton}>
          Clear
        </button>
      </div>

      {msg && <div className={styles.message}>{msg}</div>}

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Store Name</th>
              <th>Address</th>
              <th>Average Rating</th>
              <th>Your Rating</th>
              <th>Change Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.map(s => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.address}</td>
                <td>{s.avgRating || '-'}</td>
                <td>{s.myRating || '-'}</td>
                <td>
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      onClick={() => rate(s.id, n)}
                      className={`${styles.ratingButton} ${s.myRating === n ? styles.active : ''}`}
                    >
                      {n}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
