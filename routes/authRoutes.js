const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.post('/register', authController.register);
router.post('/login', authController.login);

router.get('/me', authMiddleware, authController.getCurrentUser);
router.get('/verify', authMiddleware, authController.verifyToken);

// Add admin route for getting all users
router.get('/admin/users', authMiddleware, adminMiddleware, authController.getAllUsers);

module.exports = router;