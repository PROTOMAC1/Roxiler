import React, { useState, useEffect } from "react";
import axios from "axios";
import { getToken } from "../utils/auth";
import styles from "../css/AdminDashboard.module.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [msg, setMsg] = useState("");

  // modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);

  // form states
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
    role: "user",
  });
  const [newStore, setNewStore] = useState({
    name: "",
    email: "",
    address: "",
    ownerId: "",
  });

  // load stats & lists on mount
  useEffect(() => {
    loadStats();
    loadLists();
  }, []);

  async function loadStats() {
    try {
      const res = await axios.get("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setStats(res.data);
    } catch (err) {
      setMsg("Error loading stats");
    }
  }

  async function loadLists() {
    try {
      const r1 = await axios.get("/api/admin/users", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const r2 = await axios.get("/api/admin/stores", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setUsers(r1.data);
      setStores(r2.data);
    } catch (err) {
      setMsg("Error loading lists");
    }
  }

  async function createUser(e) {
    e.preventDefault();
    try {
      await axios.post("/api/admin/create-user", newUser, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setMsg("User created successfully");
      setNewUser({
        name: "",
        email: "",
        address: "",
        password: "",
        role: "user",
      });
      loadLists();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error creating user");
    }
  }

  async function createStore(e) {
    e.preventDefault();
    if (!newStore.name.trim()) {
      setMsg("Store name is required");
      return;
    }
    try {
      await axios.post("/api/admin/create-store", newStore, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setMsg("Store created successfully");
      setNewStore({ name: "", email: "", address: "", ownerId: "" });
      loadLists();
    } catch (err) {
      setMsg(err.response?.data?.message || "Error creating store");
    }
  }

  return (
    <div className={styles.dashboard}>
      <div className={styles.topActions}>
      <h3 className={styles.heading}>Admin Dashboard</h3>
      <div className={styles.buttonGroup}>
        <button className={styles.btn} onClick={() => setShowUserModal(true)}>
          + Add User
        </button>
        <button className={styles.btn} onClick={() => setShowStoreModal(true)}>
          + Add Store
        </button>
      </div>
      </div>
      <div className={styles.message}>{msg}</div>

      {/* --- Stats Chart --- */}
      {stats && (
        <div className={styles.statsChartWrapper}>
          <h4 className={styles.chartTitle}>Platform Overview</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={[
                { name: "Users", value: stats.totalUsers },
                { name: "Stores", value: stats.totalStores },
                { name: "Ratings", value: stats.totalRatings },
              ]}
              margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="value"
                fill="#2563eb"
                barSize={60}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* --- Users Table --- */}
      <h4 className={styles.subheading}>Users</h4>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Address</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.address}</td>
              <td>{u.role}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* --- Stores Table --- */}
      <h4 className={styles.subheading}>Stores</h4>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Address</th>
            <th>Avg Rating</th>
            <th>Owner ID</th>
            <th>Owner Name</th>
          </tr>
        </thead>
        <tbody>
          {stores.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.address}</td>
              <td>{s.avgRating}</td>
              <td>{s.ownerId}</td>
              <td>{s.ownerName}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* --- User Modal --- */}
      {showUserModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h4>Add New User</h4>
            <form onSubmit={createUser} className={styles.form}>
              <input
                className={styles.input}
                placeholder="Name (20-60 chars)"
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
              />
              <input
                className={styles.input}
                placeholder="Email"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
              />
              <input
                className={styles.input}
                placeholder="Address"
                value={newUser.address}
                onChange={(e) =>
                  setNewUser({ ...newUser, address: e.target.value })
                }
              />
              <input
                className={styles.input}
                placeholder="Password"
                type="password"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
              />
              <select
                className={styles.select}
                value={newUser.role}
                onChange={(e) =>
                  setNewUser({ ...newUser, role: e.target.value })
                }
              >
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
                <option value="owner">Store Owner</option>
              </select>
              <button type="submit" className={styles.btn}>
                Create User
              </button>
            </form>
            <button
              className={styles.closeBtn}
              onClick={() => setShowUserModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* --- Store Modal --- */}
      {showStoreModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h4>Add New Store</h4>
            <form onSubmit={createStore} className={styles.form}>
              <input
                className={styles.input}
                placeholder="Store Name"
                value={newStore.name}
                onChange={(e) =>
                  setNewStore({ ...newStore, name: e.target.value })
                }
              />
              <input
                className={styles.input}
                placeholder="Email"
                value={newStore.email}
                onChange={(e) =>
                  setNewStore({ ...newStore, email: e.target.value })
                }
              />
              <input
                className={styles.input}
                placeholder="Address"
                value={newStore.address}
                onChange={(e) =>
                  setNewStore({ ...newStore, address: e.target.value })
                }
              />
              <input
                className={styles.input}
                placeholder="Owner ID (optional)"
                value={newStore.ownerId}
                onChange={(e) =>
                  setNewStore({ ...newStore, ownerId: e.target.value })
                }
              />
              <button type="submit" className={styles.btn}>
                Create Store
              </button>
            </form>
            <button
              className={styles.closeBtn}
              onClick={() => setShowStoreModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
