const {
  createTask,
  getTaskById,
  getTasksByUserId,
  getAllTasks,
  updateTask,
  deleteTask,
  updateTaskStatus
} = require('../models/taskModel');

 
const create = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, priority, dueDate } = req.body;

    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
 
    const result = await createTask(userId, title, description, priority, dueDate);

    res.status(201).json({
      message: 'Task created successfully',
      taskId: result.id
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
};

 
const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const task = await getTaskById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    
    if (task.userId !== userId && req.user.role !== 'admin') {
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
    const userId = req.user.id;
    const { status, priority } = req.query;

    let tasks = await getTasksByUserId(userId);
 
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
    const tasks = await getAllTasks();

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
    const { id } = req.params;
    const userId = req.user.id;
    const { title, description, status, priority, dueDate } = req.body;

 
    const task = await getTaskById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

  
    if (task.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
 
    await updateTask(
      id,
      title || task.title,
      description || task.description,
      status || task.status,
      priority || task.priority,
      dueDate || task.dueDate
    );

    res.status(200).json({
      message: 'Task updated successfully'
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Failed to update task', error: error.message });
  }
};

 
const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

 
    const task = await getTaskById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

   
    if (task.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
 
    await updateTaskStatus(id, status);

    res.status(200).json({
      message: 'Task status updated successfully'
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
};
 
const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

 
    const task = await getTaskById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    
    if (task.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
 
    await deleteTask(id);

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
