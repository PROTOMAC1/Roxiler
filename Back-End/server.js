require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./models');

const authRoutes = require('./routes/auth');
const storeRoutes = require('./routes/stores');
const adminRoutes = require('./routes/admin');
const ownerRoutes = require('./routes/owner');
const userRoutes = require('./routes/user');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/user', userRoutes);

const PORT = process.env.PORT || 5000;

async function init() {
  await db.sequelize.sync({ force: false }); // set true to reset DB
  // create default admin if not exists
  const adminEmail = 'admin@example.com';
  const admin = await db.User.findOne({ where: { email: adminEmail } });
  if (!admin) {
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash('Admin@123', 8); // meets rule
    await db.User.create({ name: 'Default Admin Account NameX', email: adminEmail, password: hashed, address: 'HQ', role: 'admin' });
    console.log('Default admin created: admin@example.com / Admin@123');
  }
  // create sample owner + sample store if not exist
  let owner = await db.User.findOne({ where: { email: 'owner@example.com' } });
  if (!owner) {
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash('Owner@123',8);
    owner = await db.User.create({ name: 'Default Owner Account NameXxxxxx', email: 'owner@example.com', password: hashed, address: 'OwnerAddr', role: 'owner' });
    console.log('Default owner created: owner@example.com / Owner@123');
  }
  const store = await db.Store.findOne({ where: { name: 'Sample Store' } });
  if (!store) {
    await db.Store.create({ name: 'Sample Store', email: 'store@example.com', address: 'Market Area', ownerId: owner.id });
  }

  app.listen(PORT, ()=> console.log('Server running on port', PORT));
}

init();
