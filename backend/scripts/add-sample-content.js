const mysql = require('mysql2/promise');
require('dotenv').config();

async function addSampleContent() {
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

    // Get admin user ID
    const [adminUsers] = await connection.execute(
      'SELECT id FROM users WHERE role = "admin" LIMIT 1'
    );
    
    if (adminUsers.length === 0) {
      console.error('❌ No admin user found');
      return;
    }
    
    const adminId = adminUsers[0].id;

    // Sample articles data
    const sampleArticles = [
      {
        title: 'Breaking: Major Economic Reform Announced',
        slug: 'breaking-major-economic-reform-announced',
        excerpt: 'Government announces comprehensive economic reform package to boost growth and create jobs.',
        content: `<p>In a landmark announcement today, the government unveiled a comprehensive economic reform package designed to stimulate growth and create thousands of new jobs across various sectors.</p>

<p>The reform package includes:</p>
<ul>
<li>Tax incentives for small and medium enterprises</li>
<li>Infrastructure development projects</li>
<li>Digital transformation initiatives</li>
<li>Green energy investments</li>
</ul>

<p>Finance Minister stated, "This reform package represents our commitment to building a stronger, more resilient economy that works for everyone."</p>

<p>The implementation will begin next quarter, with initial focus on the technology and manufacturing sectors.</p>`,
        categoryId: 1, // National
        featuredImage: JSON.stringify({
          url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
          alt: 'Economic Reform',
          caption: 'Government announces major economic reforms'
        }),
        isFeatured: true,
        isBreaking: true,
        isTrending: true,
        status: 'published'
      },
      {
        title: 'Technology Innovation Hub Opens in Capital',
        slug: 'technology-innovation-hub-opens-capital',
        excerpt: 'New technology hub aims to foster innovation and support startups in the region.',
        content: `<p>A state-of-the-art technology innovation hub officially opened its doors in the capital today, marking a significant milestone in the country's digital transformation journey.</p>

<p>The facility features:</p>
<ul>
<li>Modern co-working spaces</li>
<li>Advanced research laboratories</li>
<li>Startup incubation programs</li>
<li>Mentorship networks</li>
</ul>

<p>The hub is expected to support over 200 startups in its first year of operation and create more than 1,000 jobs in the technology sector.</p>`,
        categoryId: 5, // Technology
        featuredImage: JSON.stringify({
          url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=400&fit=crop',
          alt: 'Technology Hub',
          caption: 'New innovation hub opens in capital'
        }),
        isFeatured: true,
        isTrending: true,
        status: 'published'
      },
      {
        title: 'International Sports Championship Results',
        slug: 'international-sports-championship-results',
        excerpt: 'Local athletes achieve remarkable success in international competition.',
        content: `<p>Our national team delivered outstanding performances at the International Sports Championship, bringing home multiple medals and setting new records.</p>

<p>Key achievements include:</p>
<ul>
<li>3 Gold medals in athletics</li>
<li>2 Silver medals in swimming</li>
<li>1 Bronze medal in cycling</li>
<li>New national record in marathon</li>
</ul>

<p>The team's success has been attributed to improved training facilities and dedicated coaching staff.</p>`,
        categoryId: 3, // Sports
        featuredImage: JSON.stringify({
          url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=400&fit=crop',
          alt: 'Sports Championship',
          caption: 'Athletes celebrate championship victory'
        }),
        isTrending: true,
        status: 'published'
      },
      {
        title: 'Global Climate Summit Addresses Environmental Challenges',
        slug: 'global-climate-summit-environmental-challenges',
        excerpt: 'World leaders gather to discuss urgent climate action and sustainable development.',
        content: `<p>The Global Climate Summit concluded today with renewed commitments from world leaders to address climate change and promote sustainable development.</p>

<p>Key outcomes include:</p>
<ul>
<li>$100 billion climate fund established</li>
<li>Renewable energy targets increased</li>
<li>Carbon emission reduction goals</li>
<li>International cooperation agreements</li>
</ul>

<p>Environmental experts praised the summit's outcomes as a significant step forward in global climate action.</p>`,
        categoryId: 2, // International
        featuredImage: JSON.stringify({
          url: 'https://images.unsplash.com/photo-1569163139394-de4e4f43e4e3?w=800&h=400&fit=crop',
          alt: 'Climate Summit',
          caption: 'World leaders discuss climate action'
        }),
        isFeatured: true,
        status: 'published'
      },
      {
        title: 'New Business District Development Project Launched',
        slug: 'new-business-district-development-project',
        excerpt: 'Major infrastructure project to create modern business district and boost economic activity.',
        content: `<p>A ambitious new business district development project was officially launched today, promising to transform the city's commercial landscape.</p>

<p>The project includes:</p>
<ul>
<li>50-story commercial towers</li>
<li>Modern transportation links</li>
<li>Green spaces and parks</li>
<li>Shopping and entertainment complexes</li>
</ul>

<p>The development is expected to create 5,000 construction jobs and 15,000 permanent positions once completed.</p>`,
        categoryId: 4, // Business
        featuredImage: JSON.stringify({
          url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=400&fit=crop',
          alt: 'Business District',
          caption: 'New business district under development'
        }),
        status: 'published'
      },
      {
        title: 'Cultural Festival Celebrates Heritage and Traditions',
        slug: 'cultural-festival-celebrates-heritage-traditions',
        excerpt: 'Annual cultural festival showcases rich heritage with music, dance, and traditional arts.',
        content: `<p>The annual cultural festival kicked off today with vibrant celebrations showcasing the rich heritage and traditions of our diverse communities.</p>

<p>Festival highlights include:</p>
<ul>
<li>Traditional music and dance performances</li>
<li>Local artisan exhibitions</li>
<li>Cultural food festivals</li>
<li>Heritage workshops and seminars</li>
</ul>

<p>The week-long festival is expected to attract over 100,000 visitors and promote cultural tourism.</p>`,
        categoryId: 6, // Entertainment
        featuredImage: JSON.stringify({
          url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&h=400&fit=crop',
          alt: 'Cultural Festival',
          caption: 'Traditional dance performance at cultural festival'
        }),
        status: 'published'
      }
    ];

    // Insert sample articles
    for (const article of sampleArticles) {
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
          article.categoryId,
          adminId,
          article.featuredImage,
          article.status,
          article.isFeatured || false,
          article.isBreaking || false,
          article.isTrending || false,
          Math.floor(Math.random() * 1000) + 100 // Random views between 100-1100
        ]);
        
        console.log(`✅ Added article: ${article.title}`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`ℹ️ Article already exists: ${article.title}`);
        } else {
          console.error(`❌ Error adding article ${article.title}:`, error.message);
        }
      }
    }

    console.log('🎉 Sample content added successfully!');
    
  } catch (error) {
    console.error('❌ Failed to add sample content:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the script
if (require.main === module) {
  addSampleContent();
}

module.exports = { addSampleContent };
