const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixDatabase() {
  let connection;
  
  try {
    // Connect to database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '2060',
      database: process.env.DB_NAME || 'newsportal'
    });

    console.log('🔗 Connected to database');

    // Add missing columns to users table
    try {
      await connection.execute(`
        ALTER TABLE users
        ADD COLUMN is_active BOOLEAN DEFAULT TRUE
      `);
      console.log('✅ Added is_active column to users table');
    } catch (error) {
      if (error.message.includes('Duplicate column name')) {
        console.log('ℹ️ is_active column already exists in users table');
      } else {
        console.error('Error adding is_active to users:', error.message);
      }
    }

    // Add missing columns to categories table
    try {
      await connection.execute(`
        ALTER TABLE categories
        ADD COLUMN is_active BOOLEAN DEFAULT TRUE
      `);
      console.log('✅ Added is_active column to categories table');
    } catch (error) {
      if (error.message.includes('Duplicate column name')) {
        console.log('ℹ️ is_active column already exists in categories table');
      } else {
        console.error('Error adding is_active to categories:', error.message);
      }
    }

    // Check if columns exist before updating
    try {
      const [userColumns] = await connection.execute("SHOW COLUMNS FROM users LIKE 'is_active'");
      if (userColumns.length > 0) {
        await connection.execute('UPDATE users SET is_active = TRUE WHERE is_active IS NULL');
        console.log('✅ Updated users is_active values');
      }
    } catch (error) {
      console.log('ℹ️ Skipping users update:', error.message);
    }

    try {
      const [categoryColumns] = await connection.execute("SHOW COLUMNS FROM categories LIKE 'is_active'");
      if (categoryColumns.length > 0) {
        await connection.execute('UPDATE categories SET is_active = TRUE WHERE is_active IS NULL');
        console.log('✅ Updated categories is_active values');
      }
    } catch (error) {
      console.log('ℹ️ Skipping categories update:', error.message);
    }

    console.log('🎉 Database schema fixed successfully!');
    
  } catch (error) {
    console.error('❌ Database fix failed:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the fix
if (require.main === module) {
  fixDatabase();
}

module.exports = { fixDatabase };
