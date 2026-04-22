const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkSchema() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '2060',
      database: process.env.DB_NAME || 'newsportal'
    });

    console.log('🔗 Connected to database');

    // Check articles table structure
    const [articleColumns] = await connection.execute('DESCRIBE articles');
    console.log('\n📋 Articles table structure:');
    articleColumns.forEach(col => {
      console.log(`  ${col.Field} - ${col.Type} - ${col.Null} - ${col.Key} - ${col.Default}`);
    });

    // Check categories table structure
    const [categoryColumns] = await connection.execute('DESCRIBE categories');
    console.log('\n📋 Categories table structure:');
    categoryColumns.forEach(col => {
      console.log(`  ${col.Field} - ${col.Type} - ${col.Null} - ${col.Key} - ${col.Default}`);
    });

    // Check users table structure
    const [userColumns] = await connection.execute('DESCRIBE users');
    console.log('\n📋 Users table structure:');
    userColumns.forEach(col => {
      console.log(`  ${col.Field} - ${col.Type} - ${col.Null} - ${col.Key} - ${col.Default}`);
    });

    // Check existing data
    const [categories] = await connection.execute('SELECT * FROM categories');
    console.log('\n📊 Existing categories:');
    categories.forEach(cat => {
      console.log(`  ${cat.id}: ${cat.name} (${cat.slug})`);
    });

    const [users] = await connection.execute('SELECT id, name, email, role FROM users');
    console.log('\n👥 Existing users:');
    users.forEach(user => {
      console.log(`  ${user.id}: ${user.name} (${user.email}) - ${user.role}`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkSchema();
