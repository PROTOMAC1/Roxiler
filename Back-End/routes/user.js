const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../models');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// middleware for any logged in user
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'No token' });
  try {
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// update password
router.post('/update-password', auth, async (req, res) => {
  console.log('Update password request received:', req.body, 'User:', req.user);
  const { oldPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ message: 'Password too short' });
  }
  const user = await db.User.findByPk(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const ok = await bcrypt.compare(oldPassword, user.password);
  if (!ok) return res.status(400).json({ message: 'Old password incorrect' });

  const hashed = await bcrypt.hash(newPassword, 8);
  user.password = hashed;
  await user.save();
  res.json({ message: 'Password updated' });
});

module.exports = router;
