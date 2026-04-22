const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixDatabaseSchema() {
  console.log('🔧 Fixing Database Schema...');
  
  try {
    // Create database connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '2060',
      database: process.env.DB_NAME || 'newsportal'
    });

    console.log('✅ Connected to database');

    // Check current articles table structure
    console.log('🔍 Checking articles table structure...');
    const [columns] = await connection.execute('DESCRIBE articles');
    console.log('Current articles columns:', columns.map(col => col.Field));

    // Check if category_id column exists
    const hasCategoryId = columns.some(col => col.Field === 'category_id');
    const hasFeaturedImage = columns.some(col => col.Field === 'featured_image');
    const hasCreatedAt = columns.some(col => col.Field === 'created_at');

    console.log('Has category_id:', hasCategoryId);
    console.log('Has featured_image:', hasFeaturedImage);
    console.log('Has created_at:', hasCreatedAt);

    // Drop and recreate articles table with correct schema
    console.log('🗑️ Dropping dependent tables first...');
    await connection.execute('DROP TABLE IF EXISTS comments');
    await connection.execute('DROP TABLE IF EXISTS bookmarks');
    await connection.execute('DROP TABLE IF EXISTS article_likes');
    await connection.execute('DROP TABLE IF EXISTS article_views');

    console.log('🗑️ Now dropping articles table...');
    await connection.execute('DROP TABLE IF EXISTS articles');

    console.log('📝 Creating articles table with correct schema...');
    await connection.execute(`
      CREATE TABLE articles (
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

    // Verify the new structure
    console.log('✅ Articles table recreated');
    const [newColumns] = await connection.execute('DESCRIBE articles');
    console.log('New articles columns:', newColumns.map(col => col.Field));

    // Check categories table structure
    console.log('🔍 Checking categories table structure...');
    const [catColumns] = await connection.execute('DESCRIBE categories');
    console.log('Categories columns:', catColumns.map(col => col.Field));

    // Check if categories has createdAt/updatedAt issues
    const hasCreatedAtCat = catColumns.some(col => col.Field === 'createdAt');
    const hasUpdatedAtCat = catColumns.some(col => col.Field === 'updatedAt');

    if (hasCreatedAtCat || hasUpdatedAtCat) {
      console.log('🔧 Fixing categories table timestamps...');

      // Drop and recreate categories table
      await connection.execute('DROP TABLE IF EXISTS comments');
      await connection.execute('DROP TABLE IF EXISTS bookmarks');
      await connection.execute('DROP TABLE IF EXISTS article_likes');
      await connection.execute('DROP TABLE IF EXISTS article_views');
      await connection.execute('DROP TABLE IF EXISTS articles'); // Drop first due to foreign key
      await connection.execute('DROP TABLE IF EXISTS categories');
      
      // Recreate categories table
      await connection.execute(`
        CREATE TABLE categories (
          id INT PRIMARY KEY AUTO_INCREMENT,
          name VARCHAR(100) NOT NULL UNIQUE,
          slug VARCHAR(100) NOT NULL UNIQUE,
          description TEXT,
          color VARCHAR(7) DEFAULT '#007bff',
          icon VARCHAR(50) DEFAULT 'fas fa-folder',
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_active (is_active),
          INDEX idx_slug (slug)
        )
      `);

      // Recreate articles table
      await connection.execute(`
        CREATE TABLE articles (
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

      // Re-insert categories
      console.log('📝 Re-inserting categories...');
      const categories = [
        ['National', 'national', 'Latest national news and domestic affairs', '#dc3545', 'fas fa-flag'],
        ['International', 'international', 'International news and global affairs', '#007bff', 'fas fa-globe'],
        ['Sports', 'sports', 'Sports news, scores, and updates', '#28a745', 'fas fa-futbol'],
        ['Business', 'business', 'Business news and market updates', '#ffc107', 'fas fa-chart-line'],
        ['Technology', 'technology', 'Technology news and innovations', '#6f42c1', 'fas fa-microchip'],
        ['Entertainment', 'entertainment', 'Entertainment news and celebrity updates', '#fd7e14', 'fas fa-star']
      ];

      for (const category of categories) {
        const [result] = await connection.execute(
          'INSERT INTO categories (name, slug, description, color, icon, is_active) VALUES (?, ?, ?, ?, ?, ?)',
          [...category, true]
        );
        console.log(`✅ Created category: ${category[0]} (ID: ${result.insertId})`);
      }
    }

    await connection.end();
    console.log('✅ Database schema fixed successfully!');

  } catch (error) {
    console.error('❌ Schema fix failed:', error);
  }
}

fixDatabaseSchema();
