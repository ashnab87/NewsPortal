const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost', port: 3306,
      user: 'root', password: '2060', database: 'newsportal'
    });

    // Admin account
    const adminPass = await bcrypt.hash('admin123', 10);
    await conn.execute(
      'INSERT IGNORE INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, ?, ?)',
      ['Admin User', 'admin@newsportal.com', adminPass, 'admin', 1]
    );

    // Editor account
    const editorPass = await bcrypt.hash('editor123', 10);
    await conn.execute(
      'INSERT IGNORE INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, ?, ?)',
      ['Editor User', 'editor@newsportal.com', editorPass, 'editor', 1]
    );

    const [rows] = await conn.execute(
      "SELECT name, email, role, is_active FROM users WHERE role IN ('admin','editor') ORDER BY role"
    );

    console.log('\n========= CREDENTIALS =========');
    rows.forEach(r => {
      console.log(`${r.role.toUpperCase().padEnd(8)} | ${r.email} | ${r.role === 'admin' ? 'admin123' : 'editor123'} | Active: ${r.is_active ? 'Yes' : 'No'}`);
    });
    console.log('================================\n');

    await conn.end();
  } catch (err) {
    console.error('Error:', err.message);
  }
})();
