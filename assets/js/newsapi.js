// ===== NEWS PORTAL API CLIENT =====

class NewsAPI {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
    this.cache = new Map();
    this.cacheTimeout = 30 * 1000; // 30 seconds - very short cache for testing
    this.adminControlled = true; // Everything controlled by admin panel
    console.log('📡 NewsAPI initialized - All content from admin panel');
  }

  // Clear cache manually
  clearCache() {
    this.cache.clear();
    console.log('🗑️ NewsAPI cache cleared');
  }

  // Make HTTP request with caching and retry logic
  async request(endpoint, options = {}, retryCount = 0) {
    const url = `${this.baseURL}${endpoint}`;
    const cacheKey = `${url}${JSON.stringify(options)}`;
    const maxRetries = 2;
    const retryDelay = 1000; // 1 second

    // Check cache first for GET requests
    if (!options.method || options.method === 'GET') {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
        console.log('📦 Using cached data for:', endpoint);
        return cached.data;
      }
    }

    try {
      console.log(`📡 API Request (attempt ${retryCount + 1}):`, options.method || 'GET', url);

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      console.log('✅ API Request successful:', endpoint);

      // Cache successful GET requests
      if (!options.method || options.method === 'GET') {
        this.cache.set(cacheKey, {
          data,
          timestamp: Date.now()
        });
      }

      return data;
    } catch (error) {
      console.error(`❌ API request failed (attempt ${retryCount + 1}):`, error.message);

      // Retry logic for network errors
      if (retryCount < maxRetries && (
        error.message.includes('fetch') ||
        error.message.includes('network') ||
        error.message.includes('Failed to fetch') ||
        error.name === 'TypeError'
      )) {
        console.log(`🔄 Retrying request in ${retryDelay}ms... (${retryCount + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
        return this.request(endpoint, options, retryCount + 1);
      }

      // Return cached data if available during error
      const cached = this.cache.get(cacheKey);
      if (cached) {
        console.warn('📦 Using cached data due to API error:', endpoint);
        return cached.data;
      }

      // Only show error notification on final failure and not during page load
      if (retryCount >= maxRetries && !document.querySelector('.global-error-notification')) {
        if (window.showGlobalError && error.message.includes('fetch')) {
          window.showGlobalError('Connection lost. Retrying...');
        }
      }

      // Return empty success response to prevent app crashes
      return { success: false, data: [], message: error.message };
    }
  }

  // GET request
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    
    return this.request(url, {
      method: 'GET'
    });
  }

  // POST request
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // ===== NEWS ENDPOINTS =====

  // Get breaking news
  async getBreakingNews() {
    try {
      const response = await this.get('/articles', { 
        breaking: 'true', 
        status: 'published',
        limit: 10 
      });
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      console.error('Error fetching breaking news:', error);
      return { success: false, data: [] };
    }
  }

  // Get featured articles
  async getFeaturedArticles() {
    try {
      console.log('🔄 NewsAPI: Fetching featured articles...');
      const response = await this.get('/articles', {
        featured: 'true',
        status: 'published',
        limit: 6
      });
      console.log('📡 NewsAPI: Featured articles response:', response);
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      console.error('❌ NewsAPI: Error fetching featured articles:', error);
      return { success: false, data: [] };
    }
  }

  // Get trending articles
  async getTrendingArticles() {
    try {
      const response = await this.get('/articles', { 
        trending: 'true', 
        status: 'published',
        limit: 10 
      });
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      console.error('Error fetching trending articles:', error);
      return { success: false, data: [] };
    }
  }

  // Get articles with filters
  async getArticles(params = {}) {
    try {
      const defaultParams = {
        status: 'published',
        limit: 12,
        page: 1
      };
      
      const response = await this.get('/articles', { ...defaultParams, ...params });
      return {
        success: true,
        data: response.data || [],
        pagination: response.pagination || {}
      };
    } catch (error) {
      console.error('Error fetching articles:', error);
      return { success: false, data: [], pagination: {} };
    }
  }

  // Get single article by slug
  async getArticle(slug) {
    try {
      console.log('🔄 NewsAPI: Fetching article with slug:', slug);

      // First try to get the specific article
      const response = await this.get(`/articles/${slug}`);
      console.log('📡 NewsAPI: Article response:', response);

      if (response && response.data) {
        return {
          success: true,
          data: response.data
        };
      }

      // If not found, try to search all articles for this slug
      console.log('🔍 NewsAPI: Article not found by slug, searching all articles...');
      const allArticlesResponse = await this.get('/articles', {
        status: 'published',
        limit: 100
      });

      if (allArticlesResponse && allArticlesResponse.data) {
        const foundArticle = allArticlesResponse.data.find(article =>
          article.slug === slug ||
          article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug
        );

        if (foundArticle) {
          console.log('✅ NewsAPI: Found article by search:', foundArticle.title);
          return {
            success: true,
            data: foundArticle
          };
        }
      }

      console.log('❌ NewsAPI: Article not found anywhere');
      return { success: false, data: null };

    } catch (error) {
      console.error('❌ NewsAPI: Error fetching article:', error);

      // Try one more fallback - get all articles and search
      try {
        console.log('🔄 NewsAPI: Trying fallback search...');
        const fallbackResponse = await this.get('/articles');
        if (fallbackResponse && fallbackResponse.data) {
          const foundArticle = fallbackResponse.data.find(article =>
            article.slug === slug ||
            article.id.toString() === slug ||
            article.title.toLowerCase().includes(slug.toLowerCase())
          );

          if (foundArticle) {
            console.log('✅ NewsAPI: Found article by fallback:', foundArticle.title);
            return {
              success: true,
              data: foundArticle
            };
          }
        }
      } catch (fallbackError) {
        console.error('❌ NewsAPI: Fallback also failed:', fallbackError);
      }

      return { success: false, data: null };
    }
  }

  // Get categories
  async getCategories() {
    try {
      console.log('🔄 Loading categories from admin panel...');
      const response = await this.get('/categories', { active_only: 'true' });
      console.log('📊 Categories API response:', response);

      if (response.success !== false && response.data) {
        console.log('✅ Found', response.data.length, 'categories');
        return {
          success: true,
          data: response.data || []
        };
      } else {
        console.log('⚠️ No categories found or API error');
        return { success: false, data: [] };
      }
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      return { success: false, data: [] };
    }
  }

  // Get articles by category - ENHANCED FOR BETTER CATEGORY SUPPORT
  async getArticlesByCategory(categorySlug, params = {}) {
    try {
      console.log('🔄 Loading articles for category:', categorySlug, 'with params:', params);

      // Handle 'all' category
      if (categorySlug === 'all' || !categorySlug) {
        console.log('📰 Loading all articles (no category filter)');
        const response = await this.get('/articles', {
          status: 'published',
          ...params
        });
        console.log('📊 All articles response:', response.data?.length || 0, 'articles');
        return {
          success: true,
          data: response.data || [],
          pagination: response.pagination || {}
        };
      }

      // Handle specific category
      const response = await this.get('/articles', {
        category: categorySlug,
        status: 'published',
        ...params
      });

      console.log('📊 Category articles response for', categorySlug + ':', response.data?.length || 0, 'articles');

      if (response.data && response.data.length > 0) {
        console.log('✅ Found articles in category:', categorySlug);
        response.data.forEach((article, index) => {
          console.log(`  ${index + 1}. "${article.title}" (category: ${article.category_name || article.category})`);
        });
      } else {
        console.log('⚠️ No articles found in category:', categorySlug);
      }

      return {
        success: true,
        data: response.data || [],
        pagination: response.pagination || {}
      };
    } catch (error) {
      console.error('❌ Error fetching articles by category:', categorySlug, error);
      return { success: false, data: [], pagination: {} };
    }
  }

  // Search articles
  async searchArticles(query, category = 'all') {
    try {
      const params = {
        search: query,
        status: 'published',
        limit: 20
      };
      
      if (category !== 'all') {
        params.category = category;
      }
      
      const response = await this.get('/articles', params);
      return {
        success: true,
        data: response.data || [],
        pagination: response.pagination || {}
      };
    } catch (error) {
      console.error('Error searching articles:', error);
      return { success: false, data: [], pagination: {} };
    }
  }

  // Get comments for article
  async getComments(articleId) {
    try {
      const response = await this.get(`/comments/article/${articleId}`, {
        approved_only: 'true'
      });
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      console.error('Error fetching comments:', error);
      return { success: false, data: [] };
    }
  }

  // Post comment
  async postComment(commentData) {
    try {
      const response = await this.post('/comments', commentData);
      return {
        success: true,
        data: response.data,
        message: response.message
      };
    } catch (error) {
      console.error('Error posting comment:', error);
      return {
        success: false,
        message: error.message || 'Failed to post comment'
      };
    }
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
    console.log('🧹 API cache cleared');
  }

  // Test database persistence
  async testPersistence() {
    console.log('🔍 Testing database persistence...');
    try {
      // Add timestamp to bypass any caching
      const timestamp = Date.now();
      const response = await fetch(`${this.baseURL}/articles?status=published&_t=${timestamp}`);
      const data = await response.json();

      console.log('📊 Persistence test results:');
      console.log('- API Response Status:', response.status);
      console.log('- API Response OK:', response.ok);
      console.log('- Data Success:', data.success);
      console.log('- Articles Count:', data.data ? data.data.length : 0);

      if (data.success && data.data && data.data.length > 0) {
        console.log('✅ Database persistence working!');
        console.log('📰 Articles in database:');
        data.data.slice(0, 5).forEach((article, index) => {
          console.log(`${index + 1}. "${article.title}" (${article.status})`);
        });
        return { success: true, count: data.data.length };
      } else {
        console.log('❌ No articles found in database');
        return { success: false, count: 0 };
      }
    } catch (error) {
      console.error('❌ Database persistence test failed:', error);
      return { success: false, error: error.message };
    }
  }

  // Test categories and articles in each category
  async testCategoriesAndArticles() {
    console.log('🔍 Testing categories and articles distribution...');

    try {
      // Test categories first
      console.log('📂 Testing categories...');
      const categoriesResponse = await this.getCategories();

      if (!categoriesResponse.success || categoriesResponse.data.length === 0) {
        console.log('❌ No categories found! You need to create categories in admin panel first.');
        return { success: false, message: 'No categories found' };
      }

      console.log('✅ Found', categoriesResponse.data.length, 'categories:');
      categoriesResponse.data.forEach((category, index) => {
        console.log(`${index + 1}. "${category.name}" (slug: ${category.slug})`);
      });

      // Test articles in each category
      console.log('\n📰 Testing articles in each category...');
      const categoryResults = {};

      for (const category of categoriesResponse.data) {
        console.log(`\n🔍 Checking category: ${category.name} (${category.slug})`);
        const articlesResponse = await this.getArticlesByCategory(category.slug);

        categoryResults[category.slug] = {
          name: category.name,
          count: articlesResponse.data.length,
          articles: articlesResponse.data
        };

        if (articlesResponse.data.length > 0) {
          console.log(`✅ Found ${articlesResponse.data.length} articles in ${category.name}:`);
          articlesResponse.data.forEach((article, index) => {
            console.log(`  ${index + 1}. "${article.title}"`);
          });
        } else {
          console.log(`⚠️ No articles found in ${category.name} category`);
          console.log(`💡 To add articles to this category:`);
          console.log(`   1. Go to admin panel: http://localhost:3000/admin`);
          console.log(`   2. Create or edit an article`);
          console.log(`   3. Set category to "${category.name}"`);
          console.log(`   4. Set status to "published"`);
          console.log(`   5. Save the article`);
        }
      }

      // Summary
      console.log('\n📊 SUMMARY:');
      console.log('Categories:', categoriesResponse.data.length);
      let totalArticles = 0;
      Object.keys(categoryResults).forEach(slug => {
        const result = categoryResults[slug];
        console.log(`- ${result.name}: ${result.count} articles`);
        totalArticles += result.count;
      });
      console.log('Total articles:', totalArticles);

      return {
        success: true,
        categories: categoriesResponse.data.length,
        totalArticles,
        categoryResults
      };

    } catch (error) {
      console.error('❌ Error testing categories and articles:', error);
      return { success: false, error: error.message };
    }
  }

  // Transform article data to match frontend expectations
  transformArticle(article) {
    console.log('🔄 Transforming article:', article.title, 'Image data:', {
      featuredImage: article.featuredImage,
      featured_image: article.featured_image
    });

    // Handle featuredImage - it might be JSON string or direct URL
    let featuredImage = { url: 'assets/images/placeholder.jpg', alt: article.title };

    // Check both camelCase and snake_case field names
    const imageField = article.featuredImage || article.featured_image;
    console.log('🖼️ Using image field:', imageField);

    if (imageField) {
      try {
        // Try to parse as JSON first
        const parsed = JSON.parse(imageField);
        let imageUrl = parsed.url || 'assets/images/placeholder.jpg';

        // Fix relative URLs to include backend server
        if (imageUrl.startsWith('/uploads/')) {
          imageUrl = `http://localhost:3000${imageUrl}`;
        }

        featuredImage = {
          url: imageUrl,
          alt: parsed.alt || article.title,
          caption: parsed.caption || ''
        };
      } catch (e) {
        // If not JSON, treat as direct URL or path
        let imageUrl = imageField.trim();

        // Handle different URL formats
        if (imageUrl.startsWith('/uploads/')) {
          imageUrl = `http://localhost:3000${imageUrl}`;
        } else if (imageUrl.startsWith('uploads/')) {
          imageUrl = `http://localhost:3000/${imageUrl}`;
        } else if (!imageUrl.startsWith('http') && !imageUrl.startsWith('assets/')) {
          // If it's just a filename, assume it's in uploads
          imageUrl = `http://localhost:3000/uploads/${imageUrl}`;
        }

        featuredImage = {
          url: imageUrl,
          alt: article.title
        };
      }
    }

    return {
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      featuredImage: featuredImage,
      category: article.category_name || 'News',
      categorySlug: article.category_slug || 'news',
      categoryColor: article.category_color || '#007bff',
      author: {
        name: article.author_name || 'NewsPortal',
        email: article.author_email || ''
      },
      publishDate: article.publishedAt || article.createdAt,
      views: article.views || 0,
      trending: article.isTrending || false,
      featured: article.isFeatured || false,
      breaking: article.isBreaking || false
    };
  }

  // Get live news
  async getLiveNews() {
    try {
      const response = await this.get('/live-news', {
        active: 'true',
        limit: 10
      });
      return {
        success: true,
        data: response.data || []
      };
    } catch (error) {
      console.error('Error fetching live news:', error);
      return { success: false, data: [] };
    }
  }
}

// Create global instance
window.newsAPI = new NewsAPI();
