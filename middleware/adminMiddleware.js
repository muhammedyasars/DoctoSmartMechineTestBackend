const adminMiddleware = (req, res, next) => {
  try {
  
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required' });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: 'Error checking admin privileges', error: error.message });
  }
};

module.exports = adminMiddleware;
