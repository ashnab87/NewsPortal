const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { verifyToken } = require('../middleware/auth');

// Ensure notifications table exists
async function ensureTable() {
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
}
ensureTable();

// GET /api/notifications
router.get('/', verifyToken, async (req, res) => {
  try {
    const result = await executeQuery(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [req.user.id]
    );
    if (!result.success) return res.status(500).json({ success: false, message: 'DB error' });
    res.json({ success: true, data: result.data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// PATCH /api/notifications/mark-all-read (before /:id/read to avoid route conflict)
router.patch('/mark-all-read', verifyToken, async (req, res) => {
  try {
    await executeQuery('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', verifyToken, async (req, res) => {
  try {
    await executeQuery('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

// POST /api/notifications/broadcast-breaking — admin manually broadcasts breaking news notifications
router.post('/broadcast-breaking', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'editor') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const { articleId } = req.body;
    if (!articleId) return res.status(400).json({ success: false, message: 'articleId required' });

    const art = await executeQuery('SELECT id, slug, title FROM articles WHERE id = ? AND status = ?', [articleId, 'published']);
    if (!art.success || !art.data.length) return res.status(404).json({ success: false, message: 'Published article not found' });
    const article = art.data[0];

    const users = await executeQuery('SELECT id FROM users WHERE COALESCE(isActive, is_active, 1) = 1');
    if (!users.success || !users.data.length) return res.json({ success: true, sent: 0 });

    let sent = 0;
    for (const u of users.data) {
      const exists = await executeQuery('SELECT id FROM notifications WHERE user_id = ? AND article_id = ? AND type = ?', [u.id, article.id, 'breaking']);
      if (exists.success && exists.data.length > 0) continue;
      await executeQuery(
        "INSERT INTO notifications (user_id, type, title, message, article_id, article_slug) VALUES (?, 'breaking', ?, ?, ?, ?)",
        [u.id, article.title, `Breaking: ${article.title.substring(0, 120)}`, article.id, article.slug]
      );
      sent++;
    }
    res.json({ success: true, sent, message: `Notified ${sent} users` });
  } catch (err) {
    console.error('broadcast-breaking error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
