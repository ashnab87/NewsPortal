const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixCategories() {
  console.log('🔧 Fixing Categories System...');
  
  try {
    // Create database connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '2060',
      database: process.env.DB_NAME || 'newsportal'
    });

    console.log('✅ Connected to database');

    // Clear all existing categories
    console.log('🧹 Clearing existing categories...');
    await connection.execute('DELETE FROM categories');
    console.log('✅ Categories cleared');

    // Insert fresh categories
    console.log('📝 Inserting fresh categories...');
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
        'INSERT INTO categories (name, slug, description, color, icon, is_active, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
        [...category, true]
      );
      console.log(`✅ Created category: ${category[0]} (ID: ${result.insertId})`);
    }

    // Verify categories
    const [allCategories] = await connection.execute('SELECT * FROM categories ORDER BY name');
    console.log(`✅ Total categories in database: ${allCategories.length}`);
    
    allCategories.forEach(cat => {
      console.log(`  - ${cat.name} (${cat.slug}) - Active: ${cat.is_active}`);
    });

    await connection.end();
    console.log('✅ Categories fixed successfully!');

  } catch (error) {
    console.error('❌ Fix failed:', error);
  }
}

fixCategories();
