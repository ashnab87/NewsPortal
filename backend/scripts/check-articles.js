const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkArticles() {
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

    // Check existing articles with their images
    const [articles] = await connection.execute(`
      SELECT 
        id, title, slug, featured_image, status, is_featured, is_breaking, is_trending,
        category_id, author_id, created_at
      FROM articles 
      ORDER BY created_at DESC 
      LIMIT 10
    `);
    
    console.log('\n📰 Existing articles:');
    articles.forEach(article => {
      console.log(`\n  ID: ${article.id}`);
      console.log(`  Title: ${article.title}`);
      console.log(`  Slug: ${article.slug}`);
      console.log(`  Featured Image: ${article.featured_image || 'No image'}`);
      console.log(`  Status: ${article.status}`);
      console.log(`  Featured: ${article.is_featured ? 'Yes' : 'No'}`);
      console.log(`  Breaking: ${article.is_breaking ? 'Yes' : 'No'}`);
      console.log(`  Trending: ${article.is_trending ? 'Yes' : 'No'}`);
      console.log(`  Category ID: ${article.category_id}`);
      console.log(`  Author ID: ${article.author_id}`);
    });

    // Check media table
    const [media] = await connection.execute(`
      SELECT id, filename, original_name, path, created_at
      FROM media
      ORDER BY created_at DESC
      LIMIT 10
    `);

    console.log('\n🖼️ Uploaded media files:');
    if (media.length === 0) {
      console.log('  No media files found in database');
    } else {
      media.forEach(file => {
        console.log(`\n  ID: ${file.id}`);
        console.log(`  Filename: ${file.filename}`);
        console.log(`  Original: ${file.original_name}`);
        console.log(`  Path: ${file.path}`);
        console.log(`  Created: ${file.created_at}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkArticles();
