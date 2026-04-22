const mysql = require('mysql2/promise');
require('dotenv').config();

async function addTestArticles() {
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

    // Get admin user ID
    const [adminUsers] = await connection.execute(
      'SELECT id FROM users WHERE role = "admin" LIMIT 1'
    );
    
    if (adminUsers.length === 0) {
      console.error('❌ No admin user found');
      return;
    }
    
    const adminId = adminUsers[0].id;
    console.log('👤 Using admin user ID:', adminId);

    // Get category IDs
    const [categories] = await connection.execute(
      'SELECT id, name, slug FROM categories WHERE isActive = TRUE'
    );
    
    console.log('📂 Available categories:', categories.map(c => `${c.name} (${c.slug})`).join(', '));

    // Sample articles for different categories
    const sampleArticles = [
      {
        title: 'Breaking: Major Political Development in Nepal',
        slug: 'breaking-major-political-development-nepal',
        excerpt: 'A significant political development has occurred in Nepal today, affecting the entire nation.',
        content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        categorySlug: 'national',
        featuredImage: '{"url": "https://via.placeholder.com/800x400/0066cc/ffffff?text=National+News", "alt": "National News"}',
        status: 'published',
        isFeatured: true,
        isBreaking: true,
        isTrending: false
      },
      {
        title: 'International Trade Agreement Signed',
        slug: 'international-trade-agreement-signed',
        excerpt: 'A new international trade agreement has been signed between multiple countries.',
        content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        categorySlug: 'international',
        featuredImage: '{"url": "https://via.placeholder.com/800x400/009900/ffffff?text=International+News", "alt": "International News"}',
        status: 'published',
        isFeatured: false,
        isBreaking: false,
        isTrending: true
      },
      {
        title: 'Local Football Team Wins Championship',
        slug: 'local-football-team-wins-championship',
        excerpt: 'The local football team has won the national championship in a thrilling final match.',
        content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
        categorySlug: 'sports',
        featuredImage: '{"url": "https://via.placeholder.com/800x400/ff6600/ffffff?text=Sports+News", "alt": "Sports News"}',
        status: 'published',
        isFeatured: false,
        isBreaking: false,
        isTrending: true
      },
      {
        title: 'New Technology Startup Launches in Kathmandu',
        slug: 'new-technology-startup-launches-kathmandu',
        excerpt: 'A promising new technology startup has launched in Kathmandu, focusing on innovative solutions.',
        content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        categorySlug: 'technology',
        featuredImage: '{"url": "https://via.placeholder.com/800x400/6600cc/ffffff?text=Technology+News", "alt": "Technology News"}',
        status: 'published',
        isFeatured: true,
        isBreaking: false,
        isTrending: false
      },
      {
        title: 'Stock Market Shows Positive Growth',
        slug: 'stock-market-shows-positive-growth',
        excerpt: 'The stock market has shown significant positive growth this quarter.',
        content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        categorySlug: 'business',
        featuredImage: '{"url": "https://via.placeholder.com/800x400/cc6600/ffffff?text=Business+News", "alt": "Business News"}',
        status: 'published',
        isFeatured: false,
        isBreaking: false,
        isTrending: false
      }
    ];

    // Insert articles
    for (const article of sampleArticles) {
      // Find category ID
      const category = categories.find(c => c.slug === article.categorySlug);
      if (!category) {
        console.log(`⚠️ Category '${article.categorySlug}' not found, skipping article: ${article.title}`);
        continue;
      }

      try {
        const [result] = await connection.execute(`
          INSERT INTO articles (
            title, slug, excerpt, content, categoryId, authorId,
            featuredImage, status, isFeatured, isBreaking, isTrending,
            publishedAt, views, createdAt, updatedAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, NOW(), NOW())
        `, [
          article.title,
          article.slug,
          article.excerpt,
          article.content,
          category.id,
          adminId,
          article.featuredImage,
          article.status,
          article.isFeatured || false,
          article.isBreaking || false,
          article.isTrending || false,
          Math.floor(Math.random() * 1000) + 50 // Random views
        ]);

        console.log(`✅ Added article: "${article.title}" in category "${category.name}"`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`ℹ️ Article already exists: "${article.title}"`);
        } else {
          console.error(`❌ Error adding article "${article.title}":`, error.message);
        }
      }
    }

    console.log('🎉 Test articles added successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the script
if (require.main === module) {
  addTestArticles();
}

module.exports = { addTestArticles };
