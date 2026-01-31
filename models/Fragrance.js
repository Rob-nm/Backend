const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Fragrance = sequelize.define('Fragrance', {
    name: { type: DataTypes.STRING, allowNull: false },
    product_type: DataTypes.STRING,
    collection_name: DataTypes.STRING,
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    stock: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { timestamps: false, tableName: 'fragrance' }); // "tableName" para que coincida con tu SQL

module.exports = Fragrance;