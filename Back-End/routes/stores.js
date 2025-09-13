const express = require('express');
const router = express.Router();
const db = require('../models');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

// auth middleware
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'No token' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) { return res.status(401).json({ message: 'Invalid token' }); }
}

// list stores, filter by name/address query
router.get('/', auth, async (req, res) => {
  const q = (req.query.q || '').trim();
  const where = {};
  if (q) {
    where[db.Sequelize.Op.or] = [
      { name: { [db.Sequelize.Op.like]: `%${q}%` } },
      { address: { [db.Sequelize.Op.like]: `%${q}%` } }
    ];
  }
  const stores = await db.Store.findAll({ where, include: [{ model: db.Rating }] });
  // compute average and user's rating
  const out = await Promise.all(stores.map(async s => {
    const ratings = await db.Rating.findAll({ where: { storeId: s.id } });
    const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0)/ratings.length).toFixed(2) : null;
    const myRating = req.user ? (await db.Rating.findOne({ where: { storeId: s.id, userId: req.user.id } })) : null;
    return { id: s.id, name: s.name, address: s.address, ownerId: s.ownerId, avgRating: avg, myRating: myRating ? myRating.rating : null };
  }));
  return res.json(out);
});

// submit or update rating
router.post('/:id/rate', auth, async (req, res) => {
  const storeId = Number(req.params.id);
  const { rating } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating 1-5' });
  const userId = req.user.id;
  const store = await db.Store.findByPk(storeId);
  if (!store) return res.status(404).json({ message: 'Store not found' });
  let r = await db.Rating.findOne({ where: { userId, storeId } });
  if (r) {
    r.rating = rating;
    await r.save();
  } else {
    r = await db.Rating.create({ userId, storeId, rating });
  }
  return res.json({ message: 'Saved rating' });
});

module.exports = router;
