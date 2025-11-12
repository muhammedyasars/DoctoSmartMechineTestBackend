const { getConnectionPool, sql } = require('../config/db');

// Create tasks table
const createTasksTable = async () => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Tasks')
      BEGIN
        CREATE TABLE Tasks (
          id INT PRIMARY KEY IDENTITY(1,1),
          userId INT NOT NULL,
          title NVARCHAR(255) NOT NULL,
          description NVARCHAR(MAX),
          status NVARCHAR(50) DEFAULT 'pending',
          priority NVARCHAR(50) DEFAULT 'normal',
          dueDate DATETIME,
          createdAt DATETIME DEFAULT GETDATE(),
          updatedAt DATETIME DEFAULT GETDATE(),
          FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE
        );
      END
    `;
    
    await pool.request().query(query);
    console.log(' Tasks table ready');
  } catch (error) {
    console.error(' Error creating tasks table:', error);
  }
};

 
const createTask = async (userId, title, description, priority, dueDate) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      INSERT INTO Tasks (userId, title, description, status, priority, dueDate)
      VALUES (@userId, @title, @description, @status, @priority, @dueDate);
      SELECT SCOPE_IDENTITY() as id;
    `;
    
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .input('title', sql.NVarChar(255), title)
      .input('description', sql.NVarChar(sql.MAX), description || null)
      .input('status', sql.NVarChar(50), 'pending')
      .input('priority', sql.NVarChar(50), priority || 'normal')
      .input('dueDate', sql.DateTime, dueDate || null)
      .query(query);
    
    return { id: result.recordset[0].id };
  } catch (error) {
    console.error('Error creating task:', error);
    throw error;
  }
};

 
const getTaskById = async (id) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `SELECT * FROM Tasks WHERE id = @id`;
    
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(query);
    
    return result.recordset[0];
  } catch (error) {
    console.error('Error getting task:', error);
    throw error;
  }
};

 
const getTasksByUserId = async (userId) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      SELECT * FROM Tasks 
      WHERE userId = @userId 
      ORDER BY createdAt DESC
    `;
    
    const result = await pool.request()
      .input('userId', sql.Int, userId)
      .query(query);
    
    return result.recordset;
  } catch (error) {
    console.error('Error getting user tasks:', error);
    throw error;
  }
};

 
const getAllTasks = async () => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      SELECT t.*, u.name as userName, u.email as userEmail
      FROM Tasks t
      JOIN Users u ON t.userId = u.id
      ORDER BY t.createdAt DESC
    `;
    
    const result = await pool.request().query(query);
    
    return result.recordset;
  } catch (error) {
    console.error('Error getting all tasks:', error);
    throw error;
  }
};

 
const updateTask = async (id, title, description, status, priority, dueDate) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      UPDATE Tasks 
      SET title = @title, 
          description = @description, 
          status = @status, 
          priority = @priority, 
          dueDate = @dueDate,
          updatedAt = GETDATE()
      WHERE id = @id
    `;
    
    await pool.request()
      .input('id', sql.Int, id)
      .input('title', sql.NVarChar(255), title)
      .input('description', sql.NVarChar(sql.MAX), description || null)
      .input('status', sql.NVarChar(50), status)
      .input('priority', sql.NVarChar(50), priority)
      .input('dueDate', sql.DateTime, dueDate || null)
      .query(query);
    
    return { success: true };
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
};

 
const deleteTask = async (id) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `DELETE FROM Tasks WHERE id = @id`;
    
    await pool.request()
      .input('id', sql.Int, id)
      .query(query);
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};

 
const updateTaskStatus = async (id, status) => {
  try {
    const pool = await getConnectionPool();
    
    const query = `
      UPDATE Tasks 
      SET status = @status, updatedAt = GETDATE()
      WHERE id = @id
    `;
    
    await pool.request()
      .input('id', sql.Int, id)
      .input('status', sql.NVarChar(50), status)
      .query(query);
    
    return { success: true };
  } catch (error) {
    console.error('Error updating task status:', error);
    throw error;
  }
};

module.exports = {
  createTasksTable,
  createTask,
  getTaskById,
  getTasksByUserId,
  getAllTasks,
  updateTask,
  deleteTask,
  updateTaskStatus
};
