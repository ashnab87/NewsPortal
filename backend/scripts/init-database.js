const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initializeDatabase() {
  let connection;
  
  try {
    // Connect to MySQL server (without database)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '2060'
    });

    console.log('🔗 Connected to MySQL server');

    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'newsportal';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database '${dbName}' created or already exists`);

    // Use the database
    await connection.query(`USE \`${dbName}\``);

    // Create tables
    await createTables(connection);
    
    // Insert sample data
    await insertSampleData(connection);

    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

async function createTables(connection) {
  console.log('📋 Creating database tables...');

  // Categories table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL UNIQUE,
      slug VARCHAR(100) NOT NULL UNIQUE,
      description TEXT,
      color VARCHAR(7) DEFAULT '#007bff',
      icon VARCHAR(50) DEFAULT 'fas fa-newspaper',
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Users table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('admin', 'editor', 'author', 'user') DEFAULT 'user',
      avatar VARCHAR(255),
      bio TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      last_login TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Articles table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS articles (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      excerpt TEXT,
      content LONGTEXT NOT NULL,
      featured_image VARCHAR(255),
      category_id INT,
      author_id INT,
      status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
      is_featured BOOLEAN DEFAULT FALSE,
      is_breaking BOOLEAN DEFAULT FALSE,
      is_trending BOOLEAN DEFAULT FALSE,
      views INT DEFAULT 0,
      published_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
      INDEX idx_status (status),
      INDEX idx_published_at (published_at),
      INDEX idx_category (category_id),
      INDEX idx_featured (is_featured),
      INDEX idx_breaking (is_breaking),
      INDEX idx_trending (is_trending)
    )
  `);

  // Comments table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS comments (
      id INT PRIMARY KEY AUTO_INCREMENT,
      article_id INT NOT NULL,
      user_id INT,
      parent_id INT NULL,
      author_name VARCHAR(100) NOT NULL,
      author_email VARCHAR(150),
      content TEXT NOT NULL,
      is_approved BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE,
      INDEX idx_article (article_id),
      INDEX idx_approved (is_approved)
    )
  `);

  // Media table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS media (
      id INT PRIMARY KEY AUTO_INCREMENT,
      filename VARCHAR(255) NOT NULL,
      original_name VARCHAR(255) NOT NULL,
      mime_type VARCHAR(100) NOT NULL,
      size INT NOT NULL,
      path VARCHAR(500) NOT NULL,
      alt_text VARCHAR(255),
      caption TEXT,
      uploaded_by INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
      INDEX idx_mime_type (mime_type)
    )
  `);

  // Live News table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS live_news (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      link VARCHAR(500),
      is_active BOOLEAN DEFAULT TRUE,
      priority INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_active (is_active),
      INDEX idx_priority (priority)
    )
  `);

  // Settings table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      id INT PRIMARY KEY AUTO_INCREMENT,
      setting_key VARCHAR(100) NOT NULL UNIQUE,
      setting_value TEXT,
      setting_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ All tables created successfully');
}

async function insertSampleData(connection) {
  console.log('📝 Inserting sample data...');

  // Insert categories
  const categories = [
    ['National', 'national', 'Latest national news and domestic affairs', '#dc3545', 'fas fa-flag'],
    ['International', 'international', 'International news and global affairs', '#007bff', 'fas fa-globe'],
    ['Sports', 'sports', 'Sports news, scores, and updates', '#28a745', 'fas fa-futbol'],
    ['Business', 'business', 'Business news and market updates', '#ffc107', 'fas fa-chart-line'],
    ['Technology', 'technology', 'Technology news and innovations', '#6f42c1', 'fas fa-microchip'],
    ['Entertainment', 'entertainment', 'Entertainment news and celebrity updates', '#fd7e14', 'fas fa-star']
  ];

  for (const category of categories) {
    await connection.execute(
      'INSERT IGNORE INTO categories (name, slug, description, color, icon) VALUES (?, ?, ?, ?, ?)',
      category
    );
  }

  // Create admin user
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
  await connection.execute(
    'INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    ['Admin User', process.env.ADMIN_EMAIL || 'admin@newsportal.com', adminPassword, 'admin']
  );

  // Insert basic settings
  const settings = [
    ['site_name', 'NewsPortal', 'string', 'Website name'],
    ['site_description', 'Your trusted source for news', 'string', 'Website description'],
    ['articles_per_page', '12', 'number', 'Number of articles per page'],
    ['enable_comments', 'true', 'boolean', 'Enable comments on articles'],
    ['auto_approve_comments', 'false', 'boolean', 'Auto approve new comments']
  ];

  for (const setting of settings) {
    await connection.execute(
      'INSERT IGNORE INTO settings (setting_key, setting_value, setting_type, description) VALUES (?, ?, ?, ?)',
      setting
    );
  }

  console.log('✅ Sample data inserted successfully');
}

// Run initialization
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };
