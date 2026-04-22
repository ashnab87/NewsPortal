const express = require('express');
const { body, validationResult } = require('express-validator');
const { executeQuery } = require('../config/database');
const { verifyToken, requireAuthor } = require('../middleware/auth');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Helper: fan-out a breaking notification to all active users
async function broadcastBreakingNotification(articleId, articleSlug, title) {
  try {
    // Ensure table exists
    await executeQuery(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        type VARCHAR(50) NOT NULL DEFAULT 'breaking',
        title VARCHAR(255) NOT NULL,
        message TEXT,
        article_id INT DEFAULT NULL,
        article_slug VARCHAR(255) DEFAULT NULL,
        is_read TINYINT(1) NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT NOW(),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `).catch(() => {});

    // Support both isActive and is_active column naming conventions
    const users = await executeQuery('SELECT id FROM users WHERE COALESCE(isActive, is_active, 1) = 1');
    if (!users.success || !users.data.length) {
      console.log('[notifications] No active users found, skipping broadcast');
      return;
    }
    console.log(`[notifications] Broadcasting breaking notification to ${users.data.length} users for article ${articleId}`);

    for (const u of users.data) {
      await executeQuery(
        "INSERT INTO notifications (user_id, type, title, message, article_id, article_slug) VALUES (?, 'breaking', ?, ?, ?, ?)",
        [u.id, title, `Breaking: ${title.substring(0, 120)}`, articleId, articleSlug]
      );
    }
    console.log(`[notifications] Done broadcasting to ${users.data.length} users`);
  } catch (e) {
    console.error('broadcastBreakingNotification error:', e.message);
  }
}

// Optional auth middleware — attaches req.user if token present, doesn't block if absent
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
      const result = await executeQuery('SELECT id, role FROM users WHERE id = ?', [decoded.userId]);
      if (result.success && result.data.length > 0) req.user = result.data[0];
    }
  } catch {}
  next();
};

// Get all articles (public)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      category, 
      status,
      featured,
      breaking,
      trending,
      search 
    } = req.query;

    const isPrivileged = req.user && ['admin', 'editor'].includes(req.user.role);

    const offset = (page - 1) * limit;
    let whereConditions = [];
    let queryParams = [];

    // Status filtering: privileged users may request 'all' or a specific status;
    // everyone else is forced to published only.
    if (isPrivileged && status === 'all') {
      // no status condition — return everything
    } else if (isPrivileged && status) {
      whereConditions.push('a.status = ?');
      queryParams.push(status);
    } else {
      // public: always published only
      whereConditions.push('a.status = ?');
      queryParams.push('published');
    }

    if (category) {
      whereConditions.push('c.slug = ?');
      queryParams.push(category);
    }

    if (featured === 'true') {
      whereConditions.push('a.is_featured = TRUE');
    }

    if (breaking === 'true') {
      whereConditions.push('a.is_breaking = TRUE');
    }

    if (trending === 'true') {
      whereConditions.push('a.is_trending = TRUE');
    }

    if (search) {
      whereConditions.push('(a.title LIKE ? OR a.excerpt LIKE ? OR a.content LIKE ? OR c.name LIKE ? OR u.name LIKE ?)');
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    // Advanced dynamic sorting (Trending Algorithm vs Normal)
    let orderByClause = `ORDER BY
        CASE WHEN a.is_breaking = TRUE THEN 1 ELSE 2 END,
        CASE WHEN a.is_featured = TRUE THEN 1 ELSE 2 END,
        a.published_at DESC`;
        
    if (req.query.algorithm === 'trending') {
      orderByClause = 'ORDER BY (a.views + (a.likes * 2) + ((SELECT COUNT(*) FROM comments c WHERE c.article_id = a.id AND c.is_approved = TRUE) * 3)) DESC';
    }

    // Get articles with category and author info
    const articlesQuery = `
      SELECT
        a.id, a.title, a.slug, a.excerpt, a.content, a.featured_image, a.likes,
        a.status, a.is_featured, a.is_breaking, a.is_trending, a.views,
        a.published_at, a.created_at, a.updated_at,
        c.name as category_name, c.slug as category_slug, c.color as category_color,
        u.name as author_name, u.email as author_email,
        (SELECT COUNT(*) FROM comments c WHERE c.article_id = a.id AND c.is_approved = TRUE) as comment_count
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      ${whereClause}
      ${orderByClause}
      LIMIT ? OFFSET ?
    `;

    queryParams.push(parseInt(limit) || 20, parseInt(offset) || 0);

    const result = await executeQuery(articlesQuery, queryParams);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch articles'
      });
    }

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      ${whereClause}
    `;

    const countParams = queryParams.slice(0, -2); // Remove limit and offset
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
    console.error('Get articles error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single article by slug (public)
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const query = `
      SELECT
        a.id, a.title, a.slug, a.excerpt, a.content, a.featured_image,
        a.status, a.is_featured, a.is_breaking, a.is_trending, a.views,
        a.published_at, a.created_at, a.updated_at,
        c.name as category_name, c.slug as category_slug, c.color as category_color,
        u.name as author_name, u.email as author_email, u.bio as author_bio
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.slug = ? AND a.status = 'published'
    `;

    const result = await executeQuery(query, [slug]);

    if (!result.success || result.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Increment view count
    await executeQuery(
      'UPDATE articles SET views = views + 1 WHERE id = ?',
      [result.data[0].id]
    );

    res.json({
      success: true,
      data: result.data[0]
    });

  } catch (error) {
    console.error('Get article error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Test endpoint to check if server is working
router.post('/test', (req, res) => {
  console.log('🧪 Test endpoint hit with body:', req.body);
  res.json({ success: true, message: 'Test endpoint working', data: req.body });
});

// Create new article (admin/editor/author)
router.post('/', verifyToken, requireAuthor, [
  body('title').notEmpty().withMessage('Title is required').trim().isLength({ min: 1, max: 255 }).withMessage('Title must be between 1 and 255 characters'),
  body('content').notEmpty().withMessage('Content is required').trim().isLength({ min: 1 }).withMessage('Content must be at least 1 characters'),
  body('excerpt').optional().trim().isLength({ max: 500 }).withMessage('Excerpt must be less than 500 characters'),
  body('category_id').isInt({ min: 1 }).withMessage('Please select a valid category'),
  body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status')
], async (req, res) => {
  try {
    console.log('📝 Article creation request body:', req.body);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map(error => error.msg).join(', ');
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: `Validation failed: ${errorMessages}`,
        errors: errors.array()
      });
    }

    const {
      title,
      content,
      excerpt,
      category_id,
      image_url,
      status = 'draft',
      is_featured = false,
      is_breaking = false,
      is_trending = false
    } = req.body;

    // Handle image_url
    let featured_image = null;
    if (image_url && image_url.trim()) {
      featured_image = image_url.trim();
    }

    // Generate slug from title
    const slug = title.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');

    // Check if slug already exists
    const slugCheck = await executeQuery(
      'SELECT id FROM articles WHERE slug = ?',
      [slug]
    );

    if (slugCheck.success && slugCheck.data.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Article with similar title already exists'
      });
    }

    const query = `
      INSERT INTO articles (
        title, slug, content, excerpt, category_id, author_id,
        featured_image, status, is_featured, is_breaking, is_trending,
        published_at, likes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `;

    const published_at = status === 'published' ? new Date() : null;

    const result = await executeQuery(query, [
      title, slug, content, excerpt || null, category_id, req.user.id,
      featured_image, status, is_featured, is_breaking, is_trending,
      published_at
    ]);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create article'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: { id: result.data.insertId, slug }
    });

  } catch (error) {
    console.error('Create article error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update article (admin/editor/author)
router.put('/:id', verifyToken, requireAuthor, [
  body('title').optional().trim().isLength({ min: 1, max: 255 }),
  body('content').optional().trim().isLength({ min: 1 }),
  body('excerpt').optional().trim().isLength({ max: 500 }),
  body('category_id').optional().isInt({ min: 1 }),
  body('status').optional().isIn(['draft', 'published', 'archived'])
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

    const { id } = req.params;
    const updateData = req.body;

    // Check if article exists and user has permission
    const articleCheck = await executeQuery(
      'SELECT author_id FROM articles WHERE id = ?',
      [id]
    );

    if (!articleCheck.success || articleCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check permissions (authors can only edit their own articles)
    if (req.user.role === 'author' && articleCheck.data[0].author_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own articles'
      });
    }

    // Generate new slug if title is updated
    if (updateData.title) {
      const slug = updateData.title.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
      updateData.slug = slug;
    }

    // Set publishedAt if status changes to published
    if (updateData.status === 'published') {
      updateData.publishedAt = new Date();
    }

    // Build update query correctly
    const fields = Object.keys(updateData);
    if (fields.length === 0) return res.json({ success: true, message: 'Nothing to update' });
    
    // Safety: ensure only valid fields are updated
    const validFields = ['title', 'slug', 'content', 'excerpt', 'category_id', 'featured_image', 'status', 'is_featured', 'is_breaking', 'is_trending', 'published_at'];
    const filteredFields = fields.filter(f => validFields.includes(f));
    
    if (filteredFields.length === 0) return res.json({ success: true, message: 'Nothing to update' });

    const setClause = filteredFields.map(field => `${field} = ?`).join(', ');
    const values = filteredFields.map(field => updateData[field]);

    const query = `UPDATE articles SET ${setClause}, updated_at = NOW() WHERE id = ?`;
    values.push(id);

    const result = await executeQuery(query, values);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update article'
      });
    }

    res.json({
      success: true,
      message: 'Article updated successfully'
    });

  } catch (error) {
    console.error('Update article error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Approve pending article (admin/editor)
router.patch('/:id/approve', verifyToken, requireAuthor, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if article exists and is pending
    const articleCheck = await executeQuery('SELECT status, is_breaking, title, slug FROM articles WHERE id = ?', [id]);
    if (!articleCheck.success || articleCheck.data.length === 0) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    if (articleCheck.data[0].status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending articles can be approved' });
    }

    const result = await executeQuery(
      "UPDATE articles SET status = 'published', published_at = NOW(), updated_at = NOW() WHERE id = ?",
      [id]
    );

    if (!result.success) {
      return res.status(500).json({ success: false, message: 'Failed to approve article' });
    }

    // Fan-out breaking notification if article is flagged breaking
    const art = articleCheck.data[0];
    if (art.is_breaking) {
      broadcastBreakingNotification(id, art.slug, art.title).catch(() => {});
    }

    res.json({ success: true, message: 'Article approved and published successfully' });
  } catch (error) {
    console.error('Approve article error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Delete article (admin/editor)
router.delete('/:id', verifyToken, requireAuthor, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if article exists
    const articleCheck = await executeQuery(
      'SELECT author_id FROM articles WHERE id = ?',
      [id]
    );

    if (!articleCheck.success || articleCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Check permissions (authors can only delete their own articles)
    if (req.user.role === 'author' && articleCheck.data[0].author_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own articles'
      });
    }

    const result = await executeQuery(
      'DELETE FROM articles WHERE id = ?',
      [id]
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete article'
      });
    }

    res.json({
      success: true,
      message: 'Article deleted successfully'
    });

  } catch (error) {
    console.error('Delete article error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Like article endpoint (public/tracked by session via IP ideally, but simple increment for now)
router.post('/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if article exists
    const checkResult = await executeQuery('SELECT id FROM articles WHERE id = ?', [id]);
    if (!checkResult.success || checkResult.data.length === 0) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const result = await executeQuery(
      'UPDATE articles SET likes = likes + 1 WHERE id = ?',
      [id]
    );

    if (!result.success) {
      return res.status(500).json({ success: false, message: 'Failed to like article' });
    }

    res.json({ success: true, message: 'Article liked!' });
  } catch (error) {
    console.error('Like article error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
