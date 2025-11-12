const { getModels } = require('../config/db');

const create = async (req, res) => {
  try {
    const { User, Task } = getModels();
    const { createTask, getTaskById } = require('../models/taskModel');
    
    const userId = req.user.id;
    const { title, description, priority, dueDate } = req.body;

    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const taskData = {
      user_id: userId,
      title,
      description,
      priority: priority || 'normal',
      due_date: dueDate ? new Date(dueDate) : null
    };

    const task = await createTask(Task, taskData);

    res.status(201).json({
      message: 'Task created successfully',
      taskId: task.id
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
};


const getById = async (req, res) => {
  try {
    const { User, Task } = getModels();
    const { getTaskById } = require('../models/taskModel');
    
    const { id } = req.params;
    const userId = req.user.id;

    // We need to fetch the task and include the user information
    const task = await Task.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    
    if (task.user_id.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.status(200).json({
      message: 'Task retrieved',
      task
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Failed to get task', error: error.message });
  }
};


const getMyTasks = async (req, res) => {
  try {
    const { User, Task } = getModels();
    const { getTasksByUserId } = require('../models/taskModel');
    
    const userId = req.user.id;
    const { status, priority } = req.query;

    let tasks = await getTasksByUserId(Task, userId);

    if (status) {
      tasks = tasks.filter(task => task.status === status);
    }

   
    if (priority) {
      tasks = tasks.filter(task => task.priority === priority);
    }

    res.status(200).json({
      message: 'Tasks retrieved',
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get my tasks error:', error);
    res.status(500).json({ message: 'Failed to get tasks', error: error.message });
  }
};

const getAllUserTasks = async (req, res) => {
  try {
    const { User, Task } = getModels();
    const { getAllTasks } = require('../models/taskModel');
    
    const tasks = await getAllTasks(Task, User);

    res.status(200).json({
      message: 'All tasks retrieved',
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get all tasks error:', error);
    res.status(500).json({ message: 'Failed to get all tasks', error: error.message });
  }
};


const update = async (req, res) => {
  try {
    const { User, Task } = getModels();
    const { updateTask, getTaskById } = require('../models/taskModel');
    
    const { id } = req.params;
    const userId = req.user.id;
    const { title, description, status, priority, dueDate } = req.body;


    // We need to fetch the task to check ownership
    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

  
    if (task.user_id.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (dueDate !== undefined) updateData.due_date = dueDate ? new Date(dueDate) : null;

    const updatedTask = await updateTask(Task, id, updateData);
    
    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Fetch the updated task with user information
    const updatedTaskWithUser = await Task.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });

    res.status(200).json({
      message: 'Task updated successfully',
      task: updatedTaskWithUser
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
};


const updateStatus = async (req, res) => {
  try {
    const { User, Task } = getModels();
    const { updateTaskStatus, getTaskById } = require('../models/taskModel');
    
    const { id } = req.params;
    const userId = req.user.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }


    // We need to fetch the task to check ownership
    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

   
    if (task.user_id.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedTask = await updateTaskStatus(Task, id, status);
    
    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Fetch the updated task with user information
    const updatedTaskWithUser = await Task.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });

    res.status(200).json({
      message: 'Task status updated successfully',
      task: updatedTaskWithUser
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
};

const remove = async (req, res) => {
  try {
    const { User, Task } = getModels();
    const { deleteTask, getTaskById } = require('../models/taskModel');
    
    const { id } = req.params;
    const userId = req.user.id;


    // We need to fetch the task to check ownership
    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    
    if (task.user_id.toString() !== userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const result = await deleteTask(Task, id);
    
    if (!result.success) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Failed to delete task', error: error.message });
  }
};

module.exports = {
  create,
  getById,
  getMyTasks,
  getAllUserTasks,
  update,
  updateStatus,
  remove
};