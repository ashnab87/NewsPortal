const mysql = require('mysql2/promise');
require('dotenv').config();

async function testCategories() {
  console.log('🧪 Testing Categories System...');
  
  try {
    // Create database connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'newsportal'
    });

    console.log('✅ Connected to database');

    // Check existing categories
    const [existingCategories] = await connection.execute('SELECT * FROM categories');
    console.log('📋 Existing categories:', existingCategories.length);
    
    if (existingCategories.length > 0) {
      console.log('Categories found:');
      existingCategories.forEach(cat => {
        console.log(`  - ${cat.name} (${cat.slug}) - Active: ${cat.is_active}`);
      });
    }

    // Test adding a new category
    const testCategory = {
      name: 'Test Category',
      slug: 'test-category',
      description: 'This is a test category',
      color: '#ff6b6b',
      icon: 'fas fa-test'
    };

    try {
      const [result] = await connection.execute(
        'INSERT INTO categories (name, slug, description, color, icon) VALUES (?, ?, ?, ?, ?)',
        [testCategory.name, testCategory.slug, testCategory.description, testCategory.color, testCategory.icon]
      );
      console.log('✅ Test category created with ID:', result.insertId);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        console.log('⚠️ Test category already exists');
      } else {
        throw error;
      }
    }

    // Test the API endpoint
    console.log('🔍 Testing API endpoint...');
    const fetch = (await import('node-fetch')).default;
    
    try {
      const response = await fetch('http://localhost:3000/api/categories');
      const data = await response.json();
      
      if (data.success) {
        console.log('✅ API working! Found', data.data.length, 'categories');
        data.data.forEach(cat => {
          console.log(`  - ${cat.name} (${cat.slug}) - Articles: ${cat.article_count}`);
        });
      } else {
        console.log('❌ API failed:', data.message);
      }
    } catch (error) {
      console.log('❌ API request failed:', error.message);
    }

    await connection.end();
    console.log('✅ Test completed');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testCategories();
