const { getConnectionPool, sql } = require('../config/db');

 
const createUsersTable = async () => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Users')
      BEGIN
        CREATE TABLE Users (
          id INT PRIMARY KEY IDENTITY(1,1),
          name NVARCHAR(100) NOT NULL,
          email NVARCHAR(255) UNIQUE NOT NULL,
          password NVARCHAR(255) NOT NULL,
          role NVARCHAR(50) DEFAULT 'user',
          createdAt DATETIME DEFAULT GETDATE(),
          updatedAt DATETIME DEFAULT GETDATE()
        );
      END
    `;
    
    await pool.request().query(query);
    console.log('Users table ready');
  } catch (error) {
    console.error(' Error creating users table:', error);
  }
};

 
const registerUser = async (name, email, hashedPassword) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      INSERT INTO Users (name, email, password, role)
      VALUES (@name, @email, @password, @role);
      SELECT SCOPE_IDENTITY() as id;
    `;
    
    const result = await pool.request()
      .input('name', sql.NVarChar(100), name)
      .input('email', sql.NVarChar(255), email)
      .input('password', sql.NVarChar(255), hashedPassword)
      .input('role', sql.NVarChar(50), 'user')
      .query(query);
    
    return result.recordset[0];
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

 
const getUserByEmail = async (email) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `SELECT * FROM Users WHERE email = @email`;
    
    const result = await pool.request()
      .input('email', sql.NVarChar(255), email)
      .query(query);
    
    return result.recordset[0];
  } catch (error) {
    console.error('Error getting user by email:', error);
    throw error;
  }
};

 
const getUserById = async (id) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `SELECT id, name, email, role, createdAt FROM Users WHERE id = @id`;
    
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(query);
    
    return result.recordset[0];
  } catch (error) {
    console.error('Error getting user by ID:', error);
    throw error;
  }
};

 
const updateUser = async (id, name, email) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      UPDATE Users 
      SET name = @name, email = @email, updatedAt = GETDATE()
      WHERE id = @id
    `;
    
    await pool.request()
      .input('id', sql.Int, id)
      .input('name', sql.NVarChar(100), name)
      .input('email', sql.NVarChar(255), email)
      .query(query);
    
    return { success: true };
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

 
const deleteUser = async (id) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `DELETE FROM Users WHERE id = @id`;
    
    await pool.request()
      .input('id', sql.Int, id)
      .query(query);
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

 
const getAllUsers = async () => {
  try {
    const pool = await getConnectionPool();
    
    const query = `SELECT id, name, email, role, createdAt FROM Users ORDER BY createdAt DESC`;
    
    const result = await pool.request().query(query);
    
    return result.recordset;
  } catch (error) {
    console.error('Error getting all users:', error);
    throw error;
  }
};

module.exports = {
  createUsersTable,
  registerUser,
  getUserByEmail,
  getUserById,
  updateUser,
  deleteUser,
  getAllUsers
};
