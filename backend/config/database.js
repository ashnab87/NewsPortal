const mysql = require('mysql2/promise');
require('dotenv').config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '2060',
  database: process.env.DB_NAME || 'newsportal',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

// Execute query with error handling
async function executeQuery(query, params = []) {
  let cleanParams;
  try {
    // Ensure all parameters are properly typed and valid
    cleanParams = params.map(param => {
      // Handle null/undefined
      if (param === null || param === undefined) return null;

      // Handle boolean values
      if (typeof param === 'boolean') return param ? 1 : 0;

      // Handle NaN values - convert to default values
      if (typeof param === 'number' && isNaN(param)) return 0;

      // Handle string numbers that might be NaN
      if (typeof param === 'string' && param.trim() === '') return null;

      return param;
    });

    const [results] = await pool.query(query, cleanParams);
    return { success: true, data: results };
  } catch (error) {
    console.error('Database query error:', error.message);
    return { success: false, error: error.message };
  }
}

// Get database connection
async function getConnection() {
  try {
    return await pool.getConnection();
  } catch (error) {
    console.error('Failed to get database connection:', error);
    throw error;
  }
}

module.exports = {
  pool,
  testConnection,
  executeQuery,
  getConnection
};
