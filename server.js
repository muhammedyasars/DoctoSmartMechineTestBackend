const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

 
dotenv.config({ path: path.resolve(__dirname, '.env') });

const { connectDB, closeConnection } = require('./config/db');

 
const app = express();

 
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

 
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

 
app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'Server is running' });
});

 
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Task Manager Backend API' });
});

 
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Unknown error'
  });
});
 
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

 
const initializeServer = async () => {
  try {
   await connectDB();
    console.log('Connected to PostgreSQL');

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(` Server running on port ${PORT}`);
      console.log(` API URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(' Failed to start server:', error);
    process.exit(1);
  }
};


process.on('SIGINT', async () => {
  console.log('\n👋 Shutting down gracefully...');
  await closeConnection();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n👋 Shutting down gracefully...');
  await closeConnection();
  process.exit(0);
});


initializeServer();

module.exports = app;