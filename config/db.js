const { Sequelize } = require('sequelize');
require('dotenv').config();

// Import models
const { User, initializeUserModel } = require('../models/userModel');
const { Task, initializeTaskModel, associateTaskModel } = require('../models/taskModel');

console.log('DATABASE_URL:', process.env.DATABASE_URL);

let sequelize;
let isConnected = false;

const connectDB = async () => {
  if (isConnected) {
    console.log('Using existing PostgreSQL connection');
    return;
  }

  try {
    // Create Sequelize instance
    sequelize = new Sequelize(process.env.DATABASE_URL || 'postgres://postgres@localhost:5432/taskmanager', {
      logging: process.env.NODE_ENV === 'development' ? console.log : false, // Log queries in development
    });

    // Initialize models
    initializeUserModel(sequelize);
    initializeTaskModel(sequelize);
    
    // Set up associations
    associateTaskModel(Task, User);

    // Test the connection
    await sequelize.authenticate();
    isConnected = true;
    console.log('✅ PostgreSQL Connected');
    
    // Sync models
    await sequelize.sync({ alter: true });
    console.log('✅ Database & tables synced');
  } catch (error) {
    console.error('❌ PostgreSQL Connection Error:', error);
    process.exit(1);
  }
};

const closeConnection = async () => {
  if (isConnected && sequelize) {
    await sequelize.close();
    isConnected = false;
    console.log('PostgreSQL connection closed');
  }
};

const getSequelize = () => sequelize;

// Export initialized models
const getModels = () => ({
  User,
  Task
});

module.exports = { connectDB, closeConnection, getSequelize, getModels };