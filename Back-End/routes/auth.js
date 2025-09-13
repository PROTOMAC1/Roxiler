const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models');
const { Op } = require('sequelize');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// helpers: validations (simplified here)
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validPassword(pw) {
  return /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/.test(pw);
}
function validName(name) {
  return typeof name === 'string' && name.length >= 20 && name.length <= 60;
}

router.post('/register', async (req, res) => {
  const { name, email, address, password, role } = req.body;
  if (!validName(name)) return res.status(400).json({ message: 'Name 20-60 chars.' });
  if (!validEmail(email)) return res.status(400).json({ message: 'Invalid email.' });
  if (!validPassword(password)) return res.status(400).json({ message: 'Password 8-16, one uppercase and one special char.' });
  try {
    const hashed = await bcrypt.hash(password, 8);
    const user = await db.User.create({ name, email, address, password: hashed, role: role || 'user' });
    return res.json({ message: 'Registered', userId: user.id });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: 'Email may already exist' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await db.User.findOne({ where: { email } });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  return res.json({ token, role: user.role, name: user.name, userId: user.id });
});

module.exports = router;
