const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

 
router.use(authMiddleware);

 
router.post('/create', taskController.create);
router.get('/my-tasks', taskController.getMyTasks);
router.get('/:id', taskController.getById);
router.put('/:id', taskController.update);
router.patch('/:id/status', taskController.updateStatus);
router.delete('/:id', taskController.remove);

 
router.get('/admin/all-tasks', adminMiddleware, taskController.getAllUserTasks);

module.exports = router;
