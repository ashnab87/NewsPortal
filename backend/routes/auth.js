const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { executeQuery } = require('../config/database');
const { verifyToken } = require('../middleware/auth');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'np05cp4a230192@iic.edu.np',
    pass: process.env.EMAIL_PASS || 'tysg omty snkw qxjm'
  }
});
const router = express.Router();

// Create default admin user if none exists
async function createDefaultAdmin() {
  try {
    console.log('🔍 Checking for existing admin users...');

    // Check if any admin users exist
    let result = await executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE role = ?',
      ['admin']
    );

    if (!result.success) {
      // Try alternative query structure
      result = await executeQuery('SELECT COUNT(*) as count FROM users WHERE role = "admin"');
    }

    if (result.success && result.data[0].count === 0) {
      console.log('⚠️ No admin users found. Creating default admin...');

      const defaultPassword = 'admin123';
      const hashedPassword = await bcrypt.hash(defaultPassword, 10);

      // Try to insert with isActive column first
      let insertResult = await executeQuery(
        'INSERT INTO users (name, email, password, role, isActive, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
        ['Admin User', 'admin@newsportal.com', hashedPassword, 'admin', 1]
      );

      // If that fails, try with is_active column
      if (!insertResult.success) {
        insertResult = await executeQuery(
          'INSERT INTO users (name, email, password, role, is_active, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
          ['Admin User', 'admin@newsportal.com', hashedPassword, 'admin', 1]
        );
      }

      if (insertResult.success) {
        console.log('✅ Default admin user created successfully!');
        console.log('📧 Email: admin@newsportal.com');
        console.log('🔑 Password: admin123');
        console.log('⚠️ Please change the password after first login!');
      } else {
        console.error('❌ Failed to create default admin user:', insertResult.error);
      }
    } else {
      console.log('✅ Admin users already exist');
    }
  } catch (error) {
    console.error('❌ Error creating default admin:', error);
  }
}

// Initialize default admin on module load
createDefaultAdmin();

// Register
router.post('/register', [
  body('username').notEmpty().trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { username, email, password, role = 'subscriber' } = req.body;

    // Check if email already exists
    const existing = await executeQuery('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.success && existing.data.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 3600000); // 1 hour

    let result = await executeQuery(
      'INSERT INTO users (name, email, password, role, is_active, reset_token, reset_expires, createdAt, updatedAt) VALUES (?, ?, ?, ?, 0, ?, ?, NOW(), NOW())',
      [username, email, hashedPassword, role, verificationCode, expiry]
    );

    if (!result.success) {
      result = await executeQuery(
        'INSERT INTO users (name, email, password, role, isActive, reset_token, reset_expires, createdAt, updatedAt) VALUES (?, ?, ?, ?, 0, ?, ?, NOW(), NOW())',
        [username, email, hashedPassword, role, verificationCode, expiry]
      );
    }

    if (!result.success) {
      console.error('Registration insert error:', result.error);
      return res.status(500).json({ success: false, message: 'Registration failed' });
    }

    try {
      await transporter.sendMail({
        from: '"PulseNews Accounts" <np05cp4a230192@iic.edu.np>',
        to: email,
        subject: 'Verify your NewsPortal account',
        html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #0f172a; padding: 24px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Welcome to NewsPortal</h1>
            </div>
            <div style="padding: 32px 24px; background-color: #ffffff;">
              <p style="font-size: 16px; color: #333333; margin-top: 0;">Hi ${username},</p>
              <p style="font-size: 16px; color: #333333;">Thank you for registering. Please enter the following 6-digit code to verify your email address and activate your account:</p>
              
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; text-align: center; margin: 24px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #020617;">${verificationCode}</span>
              </div>
              <p style="font-size: 14px; color: #64748b;">This code is valid for 1 hour. If you didn't create an account, you can safely ignore this email.</p>
            </div>
          </div>
        `
      });
    } catch (e) { console.error('Email error:', e); }

    res.status(201).json({
      success: true,
      message: 'Account created. Please check your email for the verification code.',
      requireVerification: true,
      email: email
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Verify Email
router.post('/verify-email', [
  body('email').isEmail(),
  body('token').notEmpty()
], async (req, res) => {
  try {
    const { email, token } = req.body;
    const userRes = await executeQuery('SELECT id, name, role, reset_expires FROM users WHERE email = ? AND reset_token = ?', [email, token]);
    
    if (!userRes.success || userRes.data.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid verification code' });
    }

    const user = userRes.data[0];
    if (new Date() > new Date(user.reset_expires)) {
      return res.status(400).json({ success: false, message: 'Verification code has expired' });
    }

    let updateRes = await executeQuery(
      'UPDATE users SET is_active = 1, reset_token = NULL, reset_expires = NULL WHERE id = ?',
      [user.id]
    );

    if (!updateRes.success) {
      await executeQuery(
        'UPDATE users SET isActive = 1, reset_token = NULL, reset_expires = NULL WHERE id = ?',
        [user.id]
      );
    }

    const jwtToken = jwt.sign(
      { userId: user.id, email, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    req.session.token = jwtToken;
    req.session.user = { id: user.id, name: user.name, email, role: user.role };

    res.json({ 
      success: true, 
      message: 'Email verified successfully! Logging you in...',
      data: {
        token: jwtToken,
        user: { id: user.id, name: user.name, email, role: user.role }
      }
    });

  } catch (err) {
    console.error('Verify email error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    console.log('🔄 Attempting login for:', email);

    // Find user with lockout fields
    let result = await executeQuery(
      'SELECT id, name, email, password, role, isActive, failed_login_attempts, lockout_until FROM users WHERE email = ?',
      [email]
    );

    if (!result.success) {
      console.log('⚠️ Trying alternative column name is_active');
      result = await executeQuery(
        'SELECT id, name, email, password, role, is_active as isActive, failed_login_attempts, lockout_until FROM users WHERE email = ?',
        [email]
      );
    }

    if (!result.success || result.data.length === 0) {
      console.log('❌ User not found:', email);
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = result.data[0];

    // Check if account is deactivated
    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is deactivated' });
    }

    // ── LOCKOUT CHECK ──────────────────────────────────────────────────────────
    if (user.lockout_until && new Date() < new Date(user.lockout_until)) {
      const remaining = Math.ceil((new Date(user.lockout_until) - new Date()) / 60000);
      console.log(`🔒 Account locked for ${remaining} more min:`, email);
      return res.status(429).json({
        success: false,
        isLocked: true,
        message: `Account temporarily locked. Try again in ${remaining} minute${remaining !== 1 ? 's' : ''}.`,
        lockedUntil: user.lockout_until
      });
    }

    // ── PASSWORD VERIFICATION ─────────────────────────────────────────────────
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      const attempts = (user.failed_login_attempts || 0) + 1;
      const MAX_ATTEMPTS = 5;

      if (attempts >= MAX_ATTEMPTS) {
        // Lock the account for 10 minutes
        const lockoutUntil = new Date(Date.now() + 10 * 60 * 1000);
        await executeQuery(
          'UPDATE users SET failed_login_attempts = 0, lockout_until = ? WHERE id = ?',
          [lockoutUntil, user.id]
        );
        console.log(`🔒 Account locked after ${MAX_ATTEMPTS} attempts:`, email);
        return res.status(429).json({
          success: false,
          isLocked: true,
          message: 'Too many failed attempts. Account locked for 10 minutes.',
          lockedUntil: lockoutUntil
        });
      } else {
        await executeQuery(
          'UPDATE users SET failed_login_attempts = ? WHERE id = ?',
          [attempts, user.id]
        );
        const remaining = MAX_ATTEMPTS - attempts;
        return res.status(401).json({
          success: false,
          message: `Invalid email or password. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining before lockout.`
        });
      }
    }

    // ── SUCCESS: reset lockout fields ─────────────────────────────────────────
    await executeQuery(
      'UPDATE users SET failed_login_attempts = 0, lockout_until = NULL, last_login = NOW() WHERE id = ?',
      [user.id]
    );

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    req.session.token = token;
    req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };

    console.log('✅ Login successful for:', user.email);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during login'
    });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Could not log out'
      });
    }
    res.json({
      success: true,
      message: 'Logout successful'
    });
  });
});

// Change Password
router.post('/change-password', verifyToken, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
    
    const { currentPassword, newPassword } = req.body;
    let result = await executeQuery('SELECT password FROM users WHERE id = ?', [req.user.id]);
    
    if (!result.success || result.data.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    
    const isValid = await bcrypt.compare(currentPassword, result.data[0].password);
    if (!isValid) return res.status(401).json({ success: false, message: 'Incorrect current password' });
    
    const hashedNew = await bcrypt.hash(newPassword, 10);
    await executeQuery('UPDATE users SET password = ? WHERE id = ?', [hashedNew, req.user.id]);
    
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    console.error('Password change error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get current user
router.get('/me', verifyToken, (req, res) => {
  console.log('🔍 /me endpoint called for user:', req.user.email);

  res.json({
    success: true,
    data: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// Update Profile
router.put('/update-profile', verifyToken, [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('bio').optional().isLength({ max: 300 }).withMessage('Bio must be under 300 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
    const { name, bio } = req.body;
    // Add bio column if not exists (safe migration)
    await executeQuery('ALTER TABLE users ADD COLUMN IF NOT EXISTS bio VARCHAR(300) DEFAULT NULL').catch(() => {});
    await executeQuery('UPDATE users SET name = ?, bio = ? WHERE id = ?', [name, bio || null, req.user.id]);
    res.json({ success: true, message: 'Profile updated successfully', data: { name, bio } });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Verify token
router.get('/verify', verifyToken, (req, res) => {
  res.json({
    success: true,
    message: 'Token is valid',
    data: {
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      }
    }
  });
});

/* ═══════════════════════════════ PASSWORD MANAGEMENT ═══════════════════════════════ */

// 1. Forgot Password
router.post('/forgot-password', [body('email').isEmail()], async (req, res) => {
  try {
    const { email } = req.body;
    const userRes = await executeQuery('SELECT id FROM users WHERE email = ?', [email]);
    if (!userRes.success || userRes.data.length === 0) {
      return res.status(404).json({ success: false, message: 'If that email exists, a reset code was sent.' }); // Generic security message
    }
    
    // Generate a simple 6-digit code for reset since we aren't using email links yet
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 3600000); // 1 hour

    await executeQuery(
      'UPDATE users SET reset_token = ?, reset_expires = ? WHERE email = ?',
      [resetCode, expiry, email]
    );

    try {
      await transporter.sendMail({
        from: '"PulseNews Accounts" <np05cp4a230192@iic.edu.np>',
        to: email,
        subject: 'Reset your NewsPortal password',
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;">
            <div style="background-color:#0f172a;padding:24px;text-align:center;">
              <h1 style="color:#ffffff;margin:0;font-size:24px;">Password Reset Request</h1>
            </div>
            <div style="padding:32px 24px;background-color:#ffffff;">
              <p style="font-size:16px;color:#333333;margin-top:0;">You requested a password reset. Please use the 6-digit code below to set a new password:</p>
              <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:16px;text-align:center;margin:24px 0;">
                <span style="font-size:32px;font-weight:bold;letter-spacing:4px;color:#020617;">${resetCode}</span>
              </div>
              <p style="font-size:14px;color:#64748b;">This code is valid for 1 hour. If you didn't request this, ignore this email.</p>
            </div>
          </div>
        `
      });
    } catch (e) { console.error('Email error:', e); }

    res.json({ 
      success: true, 
      message: 'Reset code generated and sent to your email.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 2. Reset Password
router.post('/reset-password', [
  body('email').isEmail(),
  body('token').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    const userRes = await executeQuery('SELECT id, reset_expires FROM users WHERE email = ? AND reset_token = ?', [email, token]);
    
    if (!userRes.success || userRes.data.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code' });
    }

    const user = userRes.data[0];
    if (new Date() > new Date(user.reset_expires)) {
      return res.status(400).json({ success: false, message: 'Reset code has expired, please request a new one.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await executeQuery(
      'UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
      [hashedPassword, user.id]
    );

    res.json({ success: true, message: 'Password has been successfully reset!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 3. Change Password (Authenticated users in Dashboard)
router.post('/change-password', verifyToken, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userRes = await executeQuery('SELECT password FROM users WHERE id = ?', [req.user.id]);
    
    if (!userRes.success || userRes.data.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    
    const isValid = await bcrypt.compare(currentPassword, userRes.data[0].password);
    if (!isValid) return res.status(401).json({ success: false, message: 'Incorrect current password' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await executeQuery('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

    res.json({ success: true, message: 'Password updated successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error during password change' });
  }
});

module.exports = router;
