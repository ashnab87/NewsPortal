const express = require('express');
const { body, validationResult } = require('express-validator');
const { executeQuery } = require('../config/database');
const { verifyToken, requireEditor } = require('../middleware/auth');

const router = express.Router();

// Get all categories (public)
router.get('/', async (req, res) => {
  try {
    const { active_only = 'true' } = req.query;
    
    let query = `
      SELECT
        c.id, c.name, c.slug, c.description, c.color, c.icon, c.is_active,
        COUNT(a.id) as article_count
      FROM categories c
      LEFT JOIN articles a ON c.id = a.category_id AND a.status = 'published'
    `;

    if (active_only === 'true') {
      query += ' WHERE c.is_active = TRUE';
    }

    query += ' GROUP BY c.id ORDER BY c.name';

    const result = await executeQuery(query);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch categories'
      });
    }

    res.json({
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get single category by slug (public)
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const query = `
      SELECT
        c.id, c.name, c.slug, c.description, c.color, c.icon, c.isActive as is_active,
        COUNT(a.id) as article_count
      FROM categories c
      LEFT JOIN articles a ON c.id = a.category_id AND a.status = 'published'
      WHERE c.slug = ? AND c.is_active = TRUE
      GROUP BY c.id
    `;

    const result = await executeQuery(query, [slug]);

    if (!result.success || result.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: result.data[0]
    });

  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create new category (admin/editor)
router.post('/', verifyToken, requireEditor, [
  body('name').notEmpty().trim().isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i),
  body('icon').optional().trim().isLength({ max: 50 })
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
      name,
      description,
      color = '#007bff',
      icon = 'fas fa-newspaper',
      is_active = true
    } = req.body;

    // Generate slug from name
    const slug = name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');

    // Check if name or slug already exists
    const existsCheck = await executeQuery(
      'SELECT id FROM categories WHERE name = ? OR slug = ?',
      [name, slug]
    );

    if (existsCheck.success && existsCheck.data.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }

    const query = `
      INSERT INTO categories (name, slug, description, color, icon, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(query, [
      name, slug, description, color, icon, is_active
    ]);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create category'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { id: result.data.insertId, slug }
    });

  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update category (admin/editor)
router.put('/:id', verifyToken, requireEditor, [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('color').optional().matches(/^#[0-9A-F]{6}$/i),
  body('icon').optional().trim().isLength({ max: 50 })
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

    // Check if category exists
    const categoryCheck = await executeQuery(
      'SELECT id FROM categories WHERE id = ?',
      [id]
    );

    if (!categoryCheck.success || categoryCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Generate new slug if name is updated
    if (updateData.name) {
      const slug = updateData.name.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
      updateData.slug = slug;

      // Check if new name/slug conflicts with existing categories
      const conflictCheck = await executeQuery(
        'SELECT id FROM categories WHERE (name = ? OR slug = ?) AND id != ?',
        [updateData.name, slug, id]
      );

      if (conflictCheck.success && conflictCheck.data.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Category with this name already exists'
        });
      }
    }

    // Build update query securely mapping only specific fields
    const validFields = ['name', 'slug', 'description', 'color', 'icon', 'is_active'];
    const fields = Object.keys(updateData).filter(f => validFields.includes(f));
    
    if (fields.length === 0) return res.json({ success: true, message: 'Nothing to update' });
    
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => updateData[field]);

    const query = `UPDATE categories SET ${setClause}, updated_at = NOW() WHERE id = ?`;
    values.push(id);

    const result = await executeQuery(query, values);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update category'
      });
    }

    res.json({
      success: true,
      message: 'Category updated successfully'
    });

  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete category (admin/editor)
router.delete('/:id', verifyToken, requireEditor, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category exists
    const categoryCheck = await executeQuery(
      'SELECT id FROM categories WHERE id = ?',
      [id]
    );

    if (!categoryCheck.success || categoryCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has articles
    const articlesCheck = await executeQuery(
      'SELECT COUNT(*) as count FROM articles WHERE category_id = ?',
      [id]
    );

    if (articlesCheck.success && articlesCheck.data[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with existing articles. Move or delete articles first.'
      });
    }

    const result = await executeQuery(
      'DELETE FROM categories WHERE id = ?',
      [id]
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete category'
      });
    }

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });

  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
