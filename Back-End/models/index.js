const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'database.sqlite'),
  logging: false,
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require('./user')(sequelize);
db.Store = require('./store')(sequelize);
db.Rating = require('./rating')(sequelize);

// relations
db.User.hasMany(db.Rating, { foreignKey: 'userId' });
db.Rating.belongsTo(db.User, { foreignKey: 'userId' });

db.Store.hasMany(db.Rating, { foreignKey: 'storeId' });
db.Rating.belongsTo(db.Store, { foreignKey: 'storeId' });

db.Store.belongsTo(db.User, { as: 'owner', foreignKey: 'ownerId' });
db.User.hasMany(db.Store, { as: 'stores', foreignKey: 'ownerId' });

module.exports = db;
