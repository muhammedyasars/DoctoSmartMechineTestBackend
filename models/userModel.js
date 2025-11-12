const { DataTypes, Model } = require('sequelize');
class User extends Model {}

const initializeUserModel = (sequelize) => {
  User.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        len: [1, 100]
      }
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        len: [1, 255]
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [6, 1000]
      }
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      defaultValue: 'user'
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });
  
  return User;
};

// Helper functions
const createUser = async (User, userData) => {
  try {
    const user = await User.create(userData);
    return user;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

const getUserByEmail = async (User, email) => {
  try {
    return await User.findOne({
      where: { email: email.toLowerCase() }
    });
  } catch (error) {
    console.error('Error getting user by email:', error);
    throw error;
  }
};

const getUserById = async (User, id) => {
  try {
    return await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });
  } catch (error) {
    console.error('Error getting user by ID:', error);
    throw error;
  }
};

const updateUser = async (User, id, updateData) => {
  try {
    const [updatedRowsCount, [updatedUser]] = await User.update(updateData, {
      where: { id },
      returning: true,
      individualHooks: true
    });
    
    if (updatedRowsCount === 0) {
      return null;
    }
    
    
    if (updatedUser && updatedUser.password) {
      delete updatedUser.dataValues.password;
    }
    
    return updatedUser;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

const deleteUser = async (User, id) => {
  try {
    const deletedRowsCount = await User.destroy({
      where: { id }
    });
    
    return { success: deletedRowsCount > 0 };
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

const getAllUsers = async (User) => {
  try {
    return await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']]
    });
  } catch (error) {
    console.error('Error getting all users:', error);
    throw error;
  }
};

module.exports = {
  User,
  initializeUserModel,
  createUser,
  getUserByEmail,
  getUserById,
  updateUser,
  deleteUser,
  getAllUsers
};