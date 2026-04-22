const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function fixAdminUser() {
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

    // Check if admin user exists
    const [existingUsers] = await connection.execute(
      'SELECT id, email, password FROM users WHERE email = ?',
      ['admin@newsportal.com']
    );

    if (existingUsers.length > 0) {
      console.log('👤 Admin user found, updating password...');
      
      // Hash the password properly
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      // Update the admin user with correct password
      await connection.execute(
        'UPDATE users SET password = ? WHERE email = ?',
        [hashedPassword, 'admin@newsportal.com']
      );
      
      console.log('✅ Admin password updated successfully!');
    } else {
      console.log('👤 Creating new admin user...');
      
      // Hash the password
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      // Create admin user
      await connection.execute(`
        INSERT INTO users (
          name, email, password, role, isActive, isEmailVerified, 
          createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        'Admin User',
        'admin@newsportal.com',
        hashedPassword,
        'admin',
        1,
        1
      ]);
      
      console.log('✅ Admin user created successfully!');
    }

    // Verify the user can be found
    const [verifyUser] = await connection.execute(
      'SELECT id, name, email, role FROM users WHERE email = ?',
      ['admin@newsportal.com']
    );

    if (verifyUser.length > 0) {
      console.log('✅ Admin user verified:');
      console.log(`   ID: ${verifyUser[0].id}`);
      console.log(`   Name: ${verifyUser[0].name}`);
      console.log(`   Email: ${verifyUser[0].email}`);
      console.log(`   Role: ${verifyUser[0].role}`);
    }

    console.log('\n🎉 Admin user is ready!');
    console.log('📧 Email: admin@newsportal.com');
    console.log('🔑 Password: admin123');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixAdminUser();
