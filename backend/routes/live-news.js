const express = require('express');
const { body, validationResult } = require('express-validator');
const { executeQuery } = require('../config/database');
const { verifyToken, requireAuthor } = require('../middleware/auth');

const router = express.Router();

// Get all live news (public)
router.get('/', async (req, res) => {
  try {
    const { limit = 10, active = true } = req.query;
    
    let query = 'SELECT * FROM live_news';
    let params = [];
    
    if (active === 'true') {
      query += ' WHERE is_active = TRUE';
    }
    
    query += ' ORDER BY priority DESC, created_at DESC';
    
    if (limit) {
      query += ' LIMIT ?';
      params.push(parseInt(limit));
    }
    
    const liveNews = await executeQuery(query, params);
    
    res.json({
      success: true,
      data: liveNews.success ? liveNews.data : []
    });
  } catch (error) {
    console.error('Error fetching live news:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch live news'
    });
  }
});

// Get single live news item
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const liveNews = await executeQuery(
      'SELECT * FROM live_news WHERE id = ?',
      [id]
    );
    
    if (!liveNews.success || liveNews.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Live news item not found'
      });
    }
    
    res.json({
      success: true,
      data: liveNews.data[0]
    });
  } catch (error) {
    console.error('Error fetching live news item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch live news item'
    });
  }
});

// Create live news (admin/editor only)
router.post('/', 
  verifyToken,
  requireAuthor,
  [
    body('title').trim().isLength({ min: 1, max: 255 }).withMessage('Title is required and must be less than 255 characters'),
    body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
    body('link').optional({ checkFalsy: true }).isURL().withMessage('Link must be a valid URL'),
    body('priority').optional().isInt({ min: 0, max: 100 }).withMessage('Priority must be between 0 and 100')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { title, content, link, priority = 0, is_active = true } = req.body;

      const result = await executeQuery(
        'INSERT INTO live_news (title, content, link, priority, is_active) VALUES (?, ?, ?, ?, ?)',
        [title, content, link || null, priority, is_active]
      );

      const newLiveNews = await executeQuery(
        'SELECT * FROM live_news WHERE id = ?',
        [result.success ? result.data.insertId : 0]
      );

      res.status(201).json({
        success: true,
        message: 'Live news created successfully',
        data: newLiveNews.success && newLiveNews.data.length ? newLiveNews.data[0] : null
      });
    } catch (error) {
      console.error('Error creating live news:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create live news'
      });
    }
  }
);

// Update live news (admin/editor only)
router.put('/:id',
  verifyToken,
  requireAuthor,
  [
    body('title').optional().trim().isLength({ min: 1, max: 255 }).withMessage('Title must be less than 255 characters'),
    body('content').optional().trim().isLength({ min: 1 }).withMessage('Content cannot be empty'),
    body('link').optional({ checkFalsy: true }).isURL().withMessage('Link must be a valid URL'),
    body('priority').optional().isInt({ min: 0, max: 100 }).withMessage('Priority must be between 0 and 100')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { title, content, link, priority, is_active } = req.body;

      // Check if live news exists
      const existing = await executeQuery(
        'SELECT id FROM live_news WHERE id = ?',
        [id]
      );

      if (!existing.success || existing.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Live news item not found'
        });
      }

      // Build update query dynamically
      const updates = [];
      const params = [];

      if (title !== undefined) {
        updates.push('title = ?');
        params.push(title);
      }
      if (content !== undefined) {
        updates.push('content = ?');
        params.push(content);
      }
      if (link !== undefined) {
        updates.push('link = ?');
        params.push(link);
      }
      if (priority !== undefined) {
        updates.push('priority = ?');
        params.push(priority);
      }
      if (is_active !== undefined) {
        updates.push('is_active = ?');
        params.push(is_active);
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No fields to update'
        });
      }

      params.push(id);
      await executeQuery(
        `UPDATE live_news SET ${updates.join(', ')} WHERE id = ?`,
        params
      );

      const updatedLiveNews = await executeQuery(
        'SELECT * FROM live_news WHERE id = ?',
        [id]
      );

      res.json({
        success: true,
        message: 'Live news updated successfully',
        data: updatedLiveNews.success && updatedLiveNews.data.length ? updatedLiveNews.data[0] : null
      });
    } catch (error) {
      console.error('Error updating live news:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update live news'
      });
    }
  }
);

// Delete live news (admin/editor only)
router.delete('/:id',
  verifyToken,
  requireAuthor,
  async (req, res) => {
    try {
      const { id } = req.params;

      const result = await executeQuery(
        'DELETE FROM live_news WHERE id = ?',
        [id]
      );

      if (!result.success || result.data.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Live news item not found'
        });
      }

      res.json({
        success: true,
        message: 'Live news deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting live news:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete live news'
      });
    }
  }
);

module.exports = router;
