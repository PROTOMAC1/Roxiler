import React, { useState } from "react";
import axios from "axios";
import { saveAuth } from "../utils/auth";
import styles from "../css/Login.module.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");

  async function submit(e) {
    e.preventDefault();
    try {
      const res = await axios.post("/api/auth/login", { email, password: pw });
      saveAuth(res.data.token, res.data.role, res.data.name);
      setMsg("Logged in. Redirecting...");
      setTimeout(() => {
        if (res.data.role === "admin") window.location.href = "/admin";
        else if (res.data.role === "owner") window.location.href = "/owner";
        else window.location.href = "/stores";
      }, 700);
    } catch (err) {
      setMsg(err.response?.data?.message || "Error logging in");
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h3 className={styles.title}>Login</h3>
        <form onSubmit={submit} className={styles.form}>
          <input
            className={styles.input}
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className={styles.input}
            placeholder="Password"
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
          <button type="submit" className={styles.button}>
            Login
          </button>
        </form>
        <div className={styles.message}>{msg}</div>
        <div className={styles.demoBox}>
          <b>Demo accounts:</b>
          <div className={styles.demoRow}>
            Admin: admin@example.com / Admin@123
          </div>
          <div className={styles.demoRow}>
            Owner: owner@example.com / Owner@123
          </div>
        </div>
      </div>
    </div>
  );
}
