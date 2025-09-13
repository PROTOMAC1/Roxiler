const express = require('express');
const router = express.Router();
const db = require('../models');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const bcrypt = require('bcryptjs');

function authAdmin(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'No token' });
  try {
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.role !== 'admin') return res.status(403).json({ message: 'Only admin' });
    req.user = payload;
    next();
  } catch (e) { return res.status(401).json({ message: 'Invalid token' }); }
}

router.get('/dashboard', authAdmin, async (req, res) => {
  const totalUsers = await db.User.count();
  const totalStores = await db.Store.count();
  const totalRatings = await db.Rating.count();
  res.json({ totalUsers, totalStores, totalRatings });
});

// admin create user
router.post('/create-user', authAdmin, async (req, res) => {
  console.log('Create store body:', req.body);
  const { name, email, address, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
  const hashed = await bcrypt.hash(password, 8);
  try {
    const u = await db.User.create({ name, email, address, password: hashed, role: role || 'user' });
    res.json({ message: 'User created', id: u.id });
  } catch (e) {
    res.status(400).json({ message: 'Error creating user' });
  }
});

// admin create store
// POST /api/admin/create-store
router.post('/create-store', authAdmin, async (req, res) => {
  const { name, email, address, ownerId } = req.body;

  if (!ownerId) {
    return res.status(400).json({ message: 'OwnerId is required' });
  }

  const owner = await db.User.findByPk(ownerId);
  if (!owner || owner.role !== 'owner') {
    return res.status(400).json({ message: 'Invalid ownerId (must be an owner)' });
  }

  try {
    const store = await db.Store.create({ name, email, address, ownerId });
    res.json({ message: 'Store created successfully', store });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating store' });
  }
});

// list users & stores basic
router.get('/users', authAdmin, async (req, res) => {
  const users = await db.User.findAll({ attributes: ['id','name','email','address','role'] });
  res.json(users);
});

// GET /api/admin/stores
router.get('/stores', authAdmin, async (req, res) => {
  try {
    const stores = await db.Store.findAll({
      include: {
        model: db.User,
        as: 'owner',  // must match association in models
        attributes: ['id', 'name', 'email']
      }
    });

    res.json(stores.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      avgRating: s.avgRating,
      ownerId: s.owner ? s.owner.id : null,
      ownerName: s.owner ? s.owner.name : null,
      ownerEmail: s.owner ? s.owner.email : null
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching stores' });
  }
});

module.exports = router;
