const jwt = require('jsonwebtoken');
const { executeQuery } = require('../config/database');

// Verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '') || req.session.token;
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    
    // Get user from database - use standardized column names
    const result = await executeQuery(
      'SELECT id, name, email, role, COALESCE(isActive, is_active, 1) as isActive FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (!result.success || result.data.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    const user = result.data[0];

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please login again.'
      });
    }
    res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
};

// Check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
  next();
};

// Check if user is admin or editor
const requireEditor = (req, res, next) => {
  if (!['admin', 'editor'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Editor privileges required.'
    });
  }
  next();
};

// Check if user is admin, editor, or author
const requireAuthor = (req, res, next) => {
  if (!['admin', 'editor', 'author', 'user'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Please log in.'
    });
  }
  next();
};

module.exports = {
  verifyToken,
  requireAdmin,
  requireEditor,
  requireAuthor
};
