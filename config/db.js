const sql = require('mssql');
require('dotenv').config();

// Debug environment variables
console.log('DB_SERVER:', process.env.DB_SERVER);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '****' : 'NOT SET');
console.log('DB_NAME:', process.env.DB_NAME);

const config = {
  server: process.env.DB_SERVER,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: {
    port: parseInt(process.env.DB_PORT) || 1433,
    trustServerCertificate: true,
    trustedConnection: process.env.DB_TRUSTED_CONNECTION === 'true',
    encrypt: false,
    enableKeepAlive: true,
  }
};

let connectionPool = null;


const getConnectionPool = async () => {
  if (connectionPool) {
    return connectionPool;
  }

  try {
    console.log('Connecting with config:', {
      server: config.server,
      user: config.user,
      database: config.database
    });
    connectionPool = new sql.ConnectionPool(config);
    await connectionPool.connect();
    console.log(' MS SQL Server Connected Successfully');
    return connectionPool;
  } catch (error) {
    console.error(' Database Connection Error:', error);
    throw error;
  }
};


const closeConnection = async () => {
  if (connectionPool) {
    await connectionPool.close();
    connectionPool = null;
    console.log('Database connection closed');
  }
};

module.exports = { getConnectionPool, closeConnection, sql };