const { DataTypes, Model } = require('sequelize');
const { User } = require('./userModel');

// Define Task model using Sequelize
class Task extends Model {}

// Initialize function to be called after sequelize instance is created
const initializeTaskModel = (sequelize) => {
  Task.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users', // Use table name instead of model
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: [1, 255]
      }
    },
    description: {
      type: DataTypes.TEXT
    },
    status: {
      type: DataTypes.ENUM('pending', 'in_progress', 'completed'),
      defaultValue: 'pending'
    },
    priority: {
      type: DataTypes.ENUM('low', 'normal', 'high'),
      defaultValue: 'normal'
    },
    due_date: {
      type: DataTypes.DATE
    }
  }, {
    sequelize,
    modelName: 'Task',
    tableName: 'tasks',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });
  
  return Task;
};

// Define associations function to be called after all models are initialized
const associateTaskModel = (Task, User) => {
  Task.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
  User.hasMany(Task, { foreignKey: 'user_id', as: 'tasks' });
};

// Helper functions
const createTask = async (Task, taskData) => {
  try {
    const task = await Task.create(taskData);
    return task;
  } catch (error) {
    console.error('Error creating task:', error);
    throw error;
  }
};

const getTaskById = async (Task, id) => {
  try {
    // We'll need to include User model when calling this function
    return await Task.findByPk(id);
  } catch (error) {
    console.error('Error getting task:', error);
    throw error;
  }
};

const getTasksByUserId = async (Task, userId) => {
  try {
    return await Task.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });
  } catch (error) {
    console.error('Error getting user tasks:', error);
    throw error;
  }
};

const getAllTasks = async (Task, User) => {
  try {
    return await Task.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }],
      order: [['created_at', 'DESC']]
    });
  } catch (error) {
    console.error('Error getting all tasks:', error);
    throw error;
  }
};

const updateTask = async (Task, id, updateData) => {
  try {
    const [updatedRowsCount, [updatedTask]] = await Task.update(updateData, {
      where: { id },
      returning: true,
      individualHooks: true
    });
    
    if (updatedRowsCount === 0) {
      return null;
    }
    
    return updatedTask;
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
};

const deleteTask = async (Task, id) => {
  try {
    const deletedRowsCount = await Task.destroy({
      where: { id }
    });
    
    return { success: deletedRowsCount > 0 };
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};

const updateTaskStatus = async (Task, id, status) => {
  try {
    const [updatedRowsCount, [updatedTask]] = await Task.update(
      { status },
      {
        where: { id },
        returning: true,
        individualHooks: true
      }
    );
    
    if (updatedRowsCount === 0) {
      return null;
    }
    
    return updatedTask;
  } catch (error) {
    console.error('Error updating task status:', error);
    throw error;
  }
};

module.exports = {
  Task,
  initializeTaskModel,
  associateTaskModel,
  createTask,
  getTaskById,
  getTasksByUserId,
  getAllTasks,
  updateTask,
  deleteTask,
  updateTaskStatus
};