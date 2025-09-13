import React, { useState } from "react";
import axios from "axios";
import styles from "../css/Signup.module.css";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [msg, setMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    try {
      const res = await axios.post("/api/auth/register", {
        name,
        email,
        address,
        password,
        role,
      });
      setMsg("Registered. Please login.");
    } catch (err) {
      setMsg(err.response?.data?.message || "Error");
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h3 className={styles.title}>Signup</h3>
        <form onSubmit={submit} className={styles.form}>
          <input
            className={styles.input}
            placeholder="Name (20-60 chars)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className={styles.input}
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className={styles.input}
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <input
            className={styles.input}
            type="password"
            placeholder="Password (8-16 incl uppercase & special char)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div>
            <label className={styles.label}>Role:</label>
            <select
              className={styles.select}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="user">Normal User</option>
              <option value="owner">Store Owner</option>
            </select>
          </div>
          <button type="submit" className={styles.button}>
            Signup
          </button>
        </form>
        <div className={styles.message}>{msg}</div>
      </div>
    </div>
  );
}
