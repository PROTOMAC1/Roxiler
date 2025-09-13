const express = require('express');
const router = express.Router();
const db = require('../models');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

function authOwner(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'No token' });
  try {
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.role !== 'owner') return res.status(403).json({ message: 'Only owner' });
    req.user = payload;
    next();
  } catch (e) { return res.status(401).json({ message: 'Invalid token' }); }
}

router.get('/dashboard', authOwner, async (req, res) => {
  const ownerId = req.user.id;
  const stores = await db.Store.findAll({ 
    where: { ownerId }, 
    include: [db.Rating] 
  });

  const out = await Promise.all(stores.map(async s => {
    const ratings = await db.Rating.findAll({ 
      where: { storeId: s.id }, 
      include: [{ model: db.User, attributes: ['id','name','email'] }]
    });
    const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0)/ratings.length).toFixed(2) : null;
    return { 
      storeId: s.id, 
      name: s.name, 
      avgRating: avg, 
      ratings: ratings.map(r => ({ userId: r.userId, name: r.User.name, email: r.User.email, rating: r.rating })) 
    };
  }));
  res.json(out);
});


module.exports = router;
