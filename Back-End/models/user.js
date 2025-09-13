const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING(60), allowNull: false },
    email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(200), allowNull: false },
    address: { type: DataTypes.STRING(400), allowNull: true },
    role: { 
      type: DataTypes.ENUM('admin','user','owner'), 
      defaultValue: 'user' 
    }
  }, {
    timestamps: true
  });
};
