const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { verifyToken, requireEditor } = require('../middleware/auth');
const crypto = require('crypto');

const router = express.Router();

// Ensure the directory exists
// server.js uses path.join(__dirname, '../uploads')
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer memory storage (buffer)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  }
});

// Editor+ can upload images
router.post('/', verifyToken, requireEditor, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }

    // Generate unique webp filename
    const uuid = crypto.randomBytes(8).toString('hex');
    const filename = `img_${Date.now()}_${uuid}.webp`;
    const filepath = path.join(uploadDir, filename);

    // Process image with Sharp
    await sharp(req.file.buffer)
      .resize({ width: 1200, height: 800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(filepath);

    // Generate URL mapped to statically served path
    const fileUrl = `/uploads/${filename}`;

    res.status(201).json({
      success: true,
      message: 'Image fully processed, optimized and stored natively!',
      url: fileUrl
    });

  } catch (error) {
    console.error('Image processing error:', error);
    res.status(500).json({ success: false, message: 'Image compression processing failed' });
  }
});

module.exports = router;
