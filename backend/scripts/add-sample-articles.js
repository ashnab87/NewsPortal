const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '2060',
  database: 'newsportal'
};

async function addSampleArticles() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to database');

    // Sample articles data
    const articles = [
      {
        title: 'Breaking: Major Technology Breakthrough Announced',
        slug: 'breaking-major-technology-breakthrough-announced',
        excerpt: 'Scientists have made a groundbreaking discovery that could revolutionize the tech industry.',
        content: `<p>In a stunning announcement today, researchers at leading technology institutes have unveiled a breakthrough that promises to transform how we interact with digital devices.</p>

<p>The discovery, which has been years in the making, represents a significant leap forward in computational efficiency and user experience. Early tests show improvements of up to 300% in processing speed while reducing energy consumption by half.</p>

<p>"This is the kind of innovation that comes along once in a decade," said Dr. Sarah Johnson, lead researcher on the project. "We're excited about the possibilities this opens up for consumers and businesses alike."</p>

<p>The technology is expected to be commercially available within the next 18 months, with major tech companies already expressing interest in licensing agreements.</p>`,
        category_id: 1,
        author_id: 1,
        featured_image: JSON.stringify({
          url: '/uploads/tech-breakthrough.jpg',
          alt: 'Technology breakthrough announcement',
          caption: 'Scientists announcing the major breakthrough'
        }),
        status: 'published',
        is_featured: true,
        is_breaking: true,
        is_trending: false,
        views: 1250,
        published_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        title: 'Local Sports Team Wins Championship',
        slug: 'local-sports-team-wins-championship',
        excerpt: 'After a thrilling final match, our local team has secured the championship title.',
        content: `<p>In an electrifying match that kept fans on the edge of their seats, the local team emerged victorious in the championship final last night.</p>

<p>The game, which went into overtime, showcased exceptional skill and determination from both teams. However, it was the home team's strategic plays in the final minutes that secured their victory.</p>

<p>Team captain Mike Rodriguez expressed his gratitude to the fans: "This victory belongs to everyone who supported us throughout the season. We couldn't have done it without the incredible energy from our supporters."</p>

<p>The championship marks the team's first major victory in over five years, making it a historic moment for the franchise and the city.</p>`,
        category_id: 2,
        author_id: 1,
        featured_image: JSON.stringify({
          url: '/uploads/sports-championship.jpg',
          alt: 'Championship celebration',
          caption: 'Team celebrating their championship victory'
        }),
        status: 'published',
        is_featured: true,
        is_breaking: false,
        is_trending: true,
        views: 890,
        published_at: new Date(Date.now() - 3600000), // 1 hour ago
        created_at: new Date(Date.now() - 3600000),
        updated_at: new Date(Date.now() - 3600000)
      },
      {
        title: 'Economic Growth Shows Positive Trends',
        slug: 'economic-growth-shows-positive-trends',
        excerpt: 'Latest economic indicators suggest a strong recovery and sustained growth in key sectors.',
        content: `<p>Recent economic data reveals encouraging trends across multiple sectors, with analysts predicting continued growth throughout the remainder of the year.</p>

<p>Key indicators including employment rates, consumer spending, and business investments have all shown marked improvement compared to the same period last year.</p>

<p>The manufacturing sector has been particularly robust, with production levels reaching pre-pandemic highs. Service industries are also showing strong recovery, driven by increased consumer confidence.</p>

<p>Economic experts remain cautiously optimistic, noting that while the trends are positive, global uncertainties still pose potential challenges to sustained growth.</p>`,
        category_id: 3,
        author_id: 1,
        featured_image: JSON.stringify({
          url: '/uploads/economic-growth.jpg',
          alt: 'Economic growth chart',
          caption: 'Chart showing positive economic trends'
        }),
        status: 'published',
        is_featured: false,
        is_breaking: false,
        is_trending: true,
        views: 567,
        published_at: new Date(Date.now() - 7200000), // 2 hours ago
        created_at: new Date(Date.now() - 7200000),
        updated_at: new Date(Date.now() - 7200000)
      }
    ];

    // Insert articles
    for (const article of articles) {
      const query = `
        INSERT INTO articles (
          title, slug, excerpt, content, category_id, author_id,
          featured_image, status, is_featured, is_breaking, is_trending,
          views, published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        article.title,
        article.slug,
        article.excerpt,
        article.content,
        article.category_id,
        article.author_id,
        article.featured_image,
        article.status,
        article.is_featured,
        article.is_breaking,
        article.is_trending,
        article.views,
        article.published_at,
        article.created_at,
        article.updated_at
      ];

      await connection.execute(query, values);
      console.log(`Added article: ${article.title}`);
    }

    console.log('✅ Sample articles added successfully!');

  } catch (error) {
    console.error('❌ Error adding sample articles:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addSampleArticles();
