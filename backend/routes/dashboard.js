const express = require('express');
const { executeQuery } = require('../config/database');
const { verifyToken, requireAuthor } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics (admin/editor/author)
router.get('/stats', verifyToken, requireAuthor, async (req, res) => {
  try {
    const stats = {};

    // Total articles
    const articlesResult = await executeQuery(
      'SELECT COUNT(*) as total FROM articles'
    );
    stats.totalArticles = articlesResult.success ? articlesResult.data[0].total : 0;

    // Published articles
    const publishedResult = await executeQuery(
      'SELECT COUNT(*) as total FROM articles WHERE status = "published"'
    );
    stats.publishedArticles = publishedResult.success ? publishedResult.data[0].total : 0;

    // Draft articles
    const draftResult = await executeQuery(
      'SELECT COUNT(*) as total FROM articles WHERE status = "draft"'
    );
    stats.draftArticles = draftResult.success ? draftResult.data[0].total : 0;

    // Total categories
    const categoriesResult = await executeQuery(
      'SELECT COUNT(*) as total FROM categories WHERE is_active = TRUE'
    );
    stats.totalCategories = categoriesResult.success ? categoriesResult.data[0].total : 0;

    // Total users (admin only)
    if (['admin', 'editor'].includes(req.user.role)) {
      const usersResult = await executeQuery(
        'SELECT COUNT(*) as total FROM users WHERE is_active = TRUE'
      );
      stats.totalUsers = usersResult.success ? usersResult.data[0].total : 0;

      // Pending comments
      const commentsResult = await executeQuery(
        'SELECT COUNT(*) as total FROM comments WHERE isApproved = FALSE'
      );
      stats.pendingComments = commentsResult.success ? commentsResult.data[0].total : 0;
    }

    // Total views
    const viewsResult = await executeQuery(
      'SELECT SUM(views) as total FROM articles'
    );
    stats.totalViews = viewsResult.success ? (viewsResult.data[0].total || 0) : 0;

    // Recent articles (last 7 days)
    const recentResult = await executeQuery(
      'SELECT COUNT(*) as total FROM articles WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    stats.recentArticles = recentResult.success ? recentResult.data[0].total : 0;

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get recent activity (admin/editor/author)
router.get('/activity', verifyToken, requireAuthor, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const activities = [];

    // Recent articles
    const articlesQuery = `
      SELECT
        a.id, a.title, a.status, a.createdAt, a.updatedAt,
        u.name as author_name,
        'article' as type
      FROM articles a
      LEFT JOIN users u ON a.authorId = u.id
      ORDER BY a.updatedAt DESC
      LIMIT ?
    `;

    const articlesResult = await executeQuery(articlesQuery, [parseInt(limit) || 5]);
    if (articlesResult.success) {
      articlesResult.data.forEach(article => {
        activities.push({
          type: 'article',
          action: article.created_at === article.updated_at ? 'created' : 'updated',
          title: article.title,
          author: article.author_name,
          status: article.status,
          timestamp: article.updated_at,
          id: article.id
        });
      });
    }

    // Recent comments (admin/editor only)
    if (['admin', 'editor'].includes(req.user.role)) {
      const commentsQuery = `
        SELECT
          c.id, c.guestName as author_name, c.content, c.isApproved, c.createdAt,
          a.title as article_title,
          'comment' as type
        FROM comments c
        LEFT JOIN articles a ON c.articleId = a.id
        ORDER BY c.createdAt DESC
        LIMIT ?
      `;

      const commentsResult = await executeQuery(commentsQuery, [parseInt(limit) || 5]);
      if (commentsResult.success) {
        commentsResult.data.forEach(comment => {
          activities.push({
            type: 'comment',
            action: 'posted',
            title: `Comment on "${comment.article_title}"`,
            author: comment.author_name,
            status: comment.is_approved ? 'approved' : 'pending',
            timestamp: comment.created_at,
            id: comment.id,
            content: comment.content.substring(0, 100) + '...'
          });
        });
      }
    }

    // Sort all activities by timestamp
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      data: activities.slice(0, parseInt(limit))
    });

  } catch (error) {
    console.error('Get dashboard activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get popular articles (admin/editor/author)
router.get('/popular', verifyToken, requireAuthor, async (req, res) => {
  try {
    const { limit = 10, days = 30 } = req.query;

    const query = `
      SELECT
        a.id, a.title, a.slug, a.views, a.publishedAt,
        c.name as category_name,
        u.name as author_name
      FROM articles a
      LEFT JOIN categories c ON a.categoryId = c.id
      LEFT JOIN users u ON a.authorId = u.id
      WHERE a.status = 'published'
        AND a.publishedAt >= DATE_SUB(NOW(), INTERVAL ? DAY)
      ORDER BY a.views DESC
      LIMIT ?
    `;

    const result = await executeQuery(query, [parseInt(days) || 7, parseInt(limit) || 10]);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch popular articles'
      });
    }

    res.json({
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error('Get popular articles error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get category statistics (admin/editor/author)
router.get('/categories', verifyToken, requireAuthor, async (req, res) => {
  try {
    const query = `
      SELECT
        c.id, c.name, c.slug, c.color,
        COUNT(a.id) as article_count,
        SUM(a.views) as total_views
      FROM categories c
      LEFT JOIN articles a ON c.id = a.categoryId AND a.status = 'published'
      WHERE c.isActive = TRUE
      GROUP BY c.id
      ORDER BY article_count DESC
    `;

    const result = await executeQuery(query);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch category statistics'
      });
    }

    res.json({
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error('Get category stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get monthly article statistics (admin/editor/author)
router.get('/monthly-stats', verifyToken, requireAuthor, async (req, res) => {
  try {
    const query = `
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as article_count,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published_count
      FROM articles
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `;

    const result = await executeQuery(query);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch monthly statistics'
      });
    }

    res.json({
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error('Get monthly stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
