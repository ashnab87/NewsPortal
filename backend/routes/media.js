const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { executeQuery } = require('../config/database');
const { verifyToken, requireAuthor } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB default
  }
});

// Get all media files (admin/editor/author)
router.get('/', verifyToken, requireAuthor, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      mime_type 
    } = req.query;

    const offset = (page - 1) * limit;
    let whereConditions = [];
    let queryParams = [];

    if (mime_type) {
      whereConditions.push('mime_type LIKE ?');
      queryParams.push(`${mime_type}%`);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    const query = `
      SELECT
        m.id, m.filename, m.original_name, m.mime_type, m.size,
        m.path, m.alt_text, m.caption, m.created_at,
        u.name as uploaded_by_name
      FROM media m
      LEFT JOIN users u ON m.uploaded_by = u.id
      ${whereClause}
      ORDER BY m.created_at DESC
      LIMIT ? OFFSET ?
    `;

    queryParams.push(parseInt(limit) || 20, parseInt(offset) || 0);

    const result = await executeQuery(query, queryParams);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch media files'
      });
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM media ${whereClause}`;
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
    console.error('Get media error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Upload media file (admin/editor/author)
router.post('/upload', verifyToken, requireAuthor, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { alt_text, caption } = req.body;
    const file = req.file;

    // Process image with Sharp for optimization
    let processedPath = file.path;
    if (file.mimetype.startsWith('image/')) {
      try {
        const optimizedPath = file.path.replace(/\.[^/.]+$/, '_optimized.jpg');
        await sharp(file.path)
          .resize(1200, 800, { 
            fit: 'inside', 
            withoutEnlargement: true 
          })
          .jpeg({ quality: 85 })
          .toFile(optimizedPath);
        
        // Remove original and use optimized version
        await fs.unlink(file.path);
        processedPath = optimizedPath;
        file.filename = path.basename(optimizedPath);
        file.mimetype = 'image/jpeg';
      } catch (optimizeError) {
        console.warn('Image optimization failed, using original:', optimizeError.message);
      }
    }

    // Save to database
    const query = `
      INSERT INTO media (filename, original_name, mime_type, size, path, alt_text, caption, uploaded_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;

    const result = await executeQuery(query, [
      file.filename,
      file.originalname,
      file.mimetype,
      file.size,
      processedPath,
      alt_text || '',
      caption || '',
      req.user.id
    ]);

    if (!result.success) {
      // Clean up uploaded file if database save fails
      try {
        await fs.unlink(processedPath);
      } catch (unlinkError) {
        console.error('Failed to clean up file:', unlinkError);
      }
      
      return res.status(500).json({
        success: false,
        message: 'Failed to save media file'
      });
    }

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        id: result.data.insertId,
        filename: file.filename,
        original_name: file.originalname,
        mime_type: file.mimetype,
        size: file.size,
        url: `/uploads/${file.filename}`,
        full_url: `http://localhost:3000/uploads/${file.filename}`,
        alt_text: alt_text || '',
        caption: caption || ''
      }
    });

  } catch (error) {
    console.error('Upload media error:', error);
    
    // Clean up uploaded file on error
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to clean up file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update media metadata (admin/editor/author)
router.put('/:id', verifyToken, requireAuthor, async (req, res) => {
  try {
    const { id } = req.params;
    const { alt_text, caption } = req.body;

    // Check if media exists
    const mediaCheck = await executeQuery(
      'SELECT id FROM media WHERE id = ?',
      [id]
    );

    if (!mediaCheck.success || mediaCheck.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Media file not found'
      });
    }

    const result = await executeQuery(
      'UPDATE media SET alt_text = ?, caption = ? WHERE id = ?',
      [alt_text || '', caption || '', id]
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update media file'
      });
    }

    res.json({
      success: true,
      message: 'Media file updated successfully'
    });

  } catch (error) {
    console.error('Update media error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete media file (admin/editor/author)
router.delete('/:id', verifyToken, requireAuthor, async (req, res) => {
  try {
    const { id } = req.params;

    // Get media file info
    const mediaResult = await executeQuery(
      'SELECT path FROM media WHERE id = ?',
      [id]
    );

    if (!mediaResult.success || mediaResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Media file not found'
      });
    }

    const filePath = mediaResult.data[0].path;

    // Delete from database
    const deleteResult = await executeQuery(
      'DELETE FROM media WHERE id = ?',
      [id]
    );

    if (!deleteResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete media file'
      });
    }

    // Delete physical file
    try {
      await fs.unlink(filePath);
    } catch (fileError) {
      console.warn('Failed to delete physical file:', fileError.message);
    }

    res.json({
      success: true,
      message: 'Media file deleted successfully'
    });

  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
