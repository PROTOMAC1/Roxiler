import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getToken } from '../utils/auth';
import styles from '../css/OwnerDashboard.module.css';

export default function OwnerDashboard(){
  const [data,setData]=useState([]);
  const [msg,setMsg]=useState('');

  useEffect(() => {
    async function load(){
      try {
        const res = await axios.get('/api/owner/dashboard', { 
          headers: { Authorization: `Bearer ${getToken()}` } 
        });
        setData(res.data);
      } catch (err) { 
        setMsg(err.response?.data?.message || 'Error'); 
      }
    }
    load();
  }, []);

  return (
    <div className={styles.dashboard}>
      <h3 className={styles.title}>Owner Dashboard</h3>
      <div className={styles.error}>{msg}</div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Store Name</th>
            <th>Average Rating</th>
            <th>Ratings (User — Score)</th>
          </tr>
        </thead>
        <tbody>
          {data.map(s=>(
            <tr key={s.storeId}>
              <td>{s.name}</td>
              <td>{s.avgRating || '-'}</td>
              <td>
                {s.ratings.length > 0 ? (
                  <ul className={styles.ratingList}>
                    {s.ratings.map((r,i)=> 
                      <li key={i}>
                        {r.name} ({r.email}) — <b>{r.rating}</b>
                      </li>
                    )}
                  </ul>
                ) : (
                  <i>No ratings yet</i>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
