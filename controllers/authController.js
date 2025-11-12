const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getModels } = require('../config/db');

const register = async (req, res) => {
  try {
    const { User } = getModels();
    const { createUser, getUserByEmail } = require('../models/userModel');
    
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingUser = await getUserByEmail(User, email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser(User, { name, email, password: hashedPassword });
    
    // Remove password from response
    const userResponse = user.get ? user.get() : user;
    if (userResponse.password) {
      delete userResponse.password;
    }

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { User } = getModels();
    const { getUserByEmail } = require('../models/userModel');
    
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await getUserByEmail(User, email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const { User } = getModels();
    const { getUserById } = require('../models/userModel');
    
    const userId = req.user.id;

    const user = await getUserById(User, userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      message: 'User profile retrieved',
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Failed to get user profile', error: error.message });
  }
};

const verifyToken = async (req, res) => {
  try {
    res.status(200).json({
      message: 'Token is valid',
      user: req.user
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({ message: 'Token verification failed', error: error.message });
  }
};

// Add function to get all users (for admin) - renamed to avoid conflict
const getAllUsersController = async (req, res) => {
  try {
    const { User } = getModels();
    const { getAllUsers } = require('../models/userModel');
    
    const users = await getAllUsers(User);
    
    res.status(200).json({
      message: 'Users retrieved successfully',
      users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Failed to get users', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  verifyToken,
  getAllUsers: getAllUsersController
};