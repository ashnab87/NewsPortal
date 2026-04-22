const express = require('express');
const { body, validationResult } = require('express-validator');
const { executeQuery } = require('../config/database');
const { verifyToken, requireEditor } = require('../middleware/auth');

const router = express.Router();

// Get comments for an article (public)
router.get('/article/:articleId', async (req, res) => {
  try {
    const { articleId } = req.params;
    const { approved_only = 'true' } = req.query;

    let whereClause = 'WHERE c.article_id = ?';
    const queryParams = [articleId];

    if (approved_only === 'true') {
      whereClause += ' AND c.is_approved = TRUE';
    }

    const query = `
      SELECT
        c.id, c.article_id, c.parent_id, c.author_name, c.author_email,
        c.content, c.is_approved as isApproved, c.is_edited as isEdited, c.created_at as createdAt, c.updated_at as updatedAt,
        u.name as user_name, u.avatar as user_avatar
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      ${whereClause}
      ORDER BY c.created_at ASC
    `;

    const result = await executeQuery(query, queryParams);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch comments'
      });
    }

    // Organize comments into tree structure
    const comments = result.data;
    const commentMap = new Map();
    const rootComments = [];

    // First pass: create comment objects
    comments.forEach(comment => {
      comment.replies = [];
      commentMap.set(comment.id, comment);
    });

    // Second pass: organize into tree
    comments.forEach(comment => {
      if (comment.parent_id) {
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          parent.replies.push(comment);
        }
      } else {
        rootComments.push(comment);
      }
    });

    res.json({
      success: true,
      data: rootComments
    });

  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get all comments (admin/editor)
router.get('/', verifyToken, requireEditor, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      approved, 
      article_id 
    } = req.query;

    const offset = (page - 1) * limit;
    let whereConditions = [];
    let queryParams = [];

    if (approved !== undefined) {
      whereConditions.push('c.is_approved = ?');
      queryParams.push(approved === 'true');
    }

    if (article_id) {
      whereConditions.push('c.article_id = ?');
      queryParams.push(article_id);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    const query = `
      SELECT
        c.id, c.article_id, c.parent_id, c.author_name, c.author_email,
        c.content, c.is_approved as isApproved, c.created_at as createdAt, c.updated_at as updatedAt,
        a.title as article_title, a.slug as article_slug,
        u.name as user_name, u.avatar as user_avatar
      FROM comments c
      LEFT JOIN articles a ON c.article_id = a.id
      LEFT JOIN users u ON c.user_id = u.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `;

    queryParams.push(parseInt(limit) || 20, parseInt(offset) || 0);

    const result = await executeQuery(query, queryParams);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch comments'
      });
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM comments c 
      ${whereClause}
    `;
    const countParams = queryParams.slice(0, -2);
    const countResult = await executeQuery(countQuery, countParams);
    const total = countResult.success ? countResult.data[0].total : 0;

    res.json({
      success: true,
      data: result.data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get all comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create new comment (public)
router.post('/', [
  body('article_id').isInt({ min: 1 }),
  body('author_name').notEmpty().trim().isLength({ min: 2, max: 100 }),
  body('author_email').isEmail().normalizeEmail(),
  body('content').notEmpty().trim().isLength({ min: 5, max: 1000 }),
  body('parent_id').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      article_id,
      author_name,
      author_email,
      content,
      parent_id = null
    } = req.body;

    // Check if article exists
    const articleCheck = await executeQuery(
      'SELECT id FROM articles WHERE id = ? AND status = "published"',
      [article_id]
    );

    if (!articleCheck.success || articleCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check if parent comment exists (if replying)
    if (parent_id) {
      const parentCheck = await executeQuery(
        'SELECT id FROM comments WHERE id = ? AND article_id = ?',
        [parent_id, article_id]
      );

      if (!parentCheck.success || parentCheck.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Parent comment not found'
        });
      }
    }

    const query = `
      INSERT INTO comments (article_id, author_name, author_email, content, parent_id, is_approved, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    // Auto-approve comments based on settings (for now, set to false for moderation)
    const isApproved = false;

    const result = await executeQuery(query, [
      article_id, author_name, author_email, content, parent_id, isApproved
    ]);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create comment'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Comment submitted successfully. It will be reviewed before publication.',
      data: { id: result.data.insertId }
    });

  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Edit own comment (authenticated user)
router.put('/:id', verifyToken, [
  body('content').notEmpty().trim().isLength({ min: 5, max: 1000 })
], async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    // Check ownership by matching email
    const commentCheck = await executeQuery('SELECT author_email FROM comments WHERE id = ?', [id]);
    if (!commentCheck.success || commentCheck.data.length === 0) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (commentCheck.data[0].author_email !== req.user.email) {
      return res.status(403).json({ success: false, message: 'You can only edit your own comments' });
    }

    const result = await executeQuery(
      'UPDATE comments SET content = ?, is_edited = TRUE, updated_at = NOW() WHERE id = ?',
      [content, id]
    );

    if (!result.success || result.data.affectedRows === 0) {
      return res.status(500).json({ success: false, message: 'Failed to update comment' });
    }

    res.json({ success: true, message: 'Comment updated successfully' });
  } catch (error) {
    console.error('Edit comment error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Delete own comment (authenticated user)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership by matching email
    const commentCheck = await executeQuery('SELECT author_email FROM comments WHERE id = ?', [id]);
    if (!commentCheck.success || commentCheck.data.length === 0) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (commentCheck.data[0].author_email !== req.user.email) {
      return res.status(403).json({ success: false, message: 'You can only delete your own comments' });
    }

    const result = await executeQuery('DELETE FROM comments WHERE id = ?', [id]);

    if (!result.success || result.data.affectedRows === 0) {
      return res.status(500).json({ success: false, message: 'Failed to delete comment' });
    }

    res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});


// Approve/reject comment (admin/editor)
router.patch('/:id/approve', verifyToken, requireEditor, async (req, res) => {
  try {
    const { id } = req.params;
    const { approved } = req.body;

    const result = await executeQuery(
      'UPDATE comments SET is_approved = ?, updated_at = NOW() WHERE id = ?',
      [approved, id]
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update comment'
      });
    }

    res.json({
      success: true,
      message: `Comment ${approved ? 'approved' : 'rejected'} successfully`
    });

  } catch (error) {
    console.error('Approve comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete comment (admin/editor)
router.delete('/:id', verifyToken, requireEditor, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await executeQuery(
      'DELETE FROM comments WHERE id = ?',
      [id]
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete comment'
      });
    }

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });

  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
