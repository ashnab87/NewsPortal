// ===== CATEGORY PAGE FUNCTIONALITY - ADMIN PANEL CONTROLLED =====

// Category page manager
const CategoryPage = {
  currentCategory: 'all',
  currentFilter: 'all',
  currentSort: 'latest',
  articlesLoaded: 12,
  isLoading: false,

  async init() {
    console.log('🔄 Initializing Category Page - Admin Panel Controlled');
    this.getCurrentCategory();
    await this.updatePageTitle();
    await this.loadArticles();
    this.bindEvents();
  },

  // Get category from URL
  getCurrentCategory() {
    const urlParams = new URLSearchParams(window.location.search);
    this.currentCategory = urlParams.get('cat') || 'all';
    console.log('📂 Current category:', this.currentCategory);
  },
  
  // Update page title and heading
  updatePageTitle() {
    const currentLang = LanguageManager.getCurrentLanguage();
    const categoryName = LanguageManager.getTranslation(this.currentCategory);
    
    // Update page title
    document.title = `${categoryName} - NewsPortal`;
    document.getElementById('categoryTitle').textContent = `${categoryName} - NewsPortal`;
    
    // Update breadcrumb
    const currentCategoryElement = document.getElementById('currentCategory');
    if (currentCategoryElement) {
      currentCategoryElement.textContent = categoryName;
    }
    
    // Update category heading
    const categoryHeading = document.getElementById('categoryHeading');
    const categoryDescription = document.getElementById('categoryDescription');
    
    if (categoryHeading) {
      categoryHeading.textContent = `${categoryName} ${LanguageManager.getTranslation('latest_news') || 'News'}`;
    }
    
    if (categoryDescription) {
      const descriptions = {
        en: {
          all: 'Latest news and updates from all categories',
          national: 'Latest national news and domestic affairs',
          international: 'International news and global affairs',
          sports: 'Sports news, scores, and updates',
          technology: 'Technology news and innovations',
          business: 'Business news and market updates',
          entertainment: 'Entertainment news and celebrity updates'
        },
        ne: {
          all: 'सबै श्रेणीहरूबाट पछिल्लो समाचार र अपडेटहरू',
          national: 'पछिल्लो राष्ट्रिय समाचार र घरेलु मामिलाहरू',
          international: 'अन्तर्राष्ट्रिय समाचार र विश्वव्यापी मामिलाहरू',
          sports: 'खेलकुद समाचार, स्कोर र अपडेटहरू',
          technology: 'प्रविधि समाचार र नवाचारहरू',
          business: 'व्यापारिक समाचार र बजार अपडेटहरू',
          entertainment: 'मनोरञ्जन समाचार र सेलिब्रिटी अपडेटहरू'
        }
      };
      
      const description = descriptions[currentLang]?.[this.currentCategory] || descriptions.en[this.currentCategory];
      categoryDescription.textContent = description;
    }
  },
  
  // Load articles for current category - ADMIN PANEL CONTROLLED
  async loadArticles() {
    const container = document.getElementById('articlesGrid');
    if (!container) return;

    this.isLoading = true;

    // Show loading state
    container.innerHTML = `
      <div class="loading-state">
        <i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: var(--primary); margin-bottom: 1rem;"></i>
        <p>Loading articles from admin panel...</p>
      </div>
    `;

    try {
      console.log('🔄 Loading articles for category:', this.currentCategory);

      // Load articles from admin panel API
      const response = await newsAPI.getArticlesByCategory(this.currentCategory, {
        limit: this.articlesLoaded,
        status: 'published'
      });

      if (response.success && response.data.length > 0) {
        console.log('✅ Found', response.data.length, 'articles in category:', this.currentCategory);

        // Transform articles for display
        const articles = response.data.map(article => newsAPI.transformArticle(article));

        // Cache articles globally for bookmark functionality
        window.apiArticlesCache = window.apiArticlesCache || [];
        articles.forEach(article => {
          const existingIndex = window.apiArticlesCache.findIndex(cached => cached.id === article.id);
          if (existingIndex >= 0) {
            window.apiArticlesCache[existingIndex] = article;
          } else {
            window.apiArticlesCache.push(article);
          }
        });

        // Apply sorting (date filter and other filters can be added later)
        const sortedArticles = this.applySorting(articles);

        // Display articles
        container.innerHTML = sortedArticles.map(article => this.createArticleCard(article)).join('');

        // Update load more button visibility
        this.updateLoadMoreButton(sortedArticles.length);

      } else {
        console.log('⚠️ No articles found in category:', this.currentCategory);
        this.showNoArticlesMessage(container);
      }

    } catch (error) {
      console.error('❌ Error loading articles:', error);
      this.showErrorMessage(container);
    } finally {
      this.isLoading = false;
    }
  },

  // Show no articles message
  showNoArticlesMessage(container) {
    container.innerHTML = `
      <div class="no-results">
        <i class="fas fa-newspaper" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
        <h3>No Articles Found</h3>
        <p>No articles found in this category. Add articles from the admin panel.</p>
        <a href="/admin" target="_blank" class="btn btn-primary" style="margin-top: 1rem;">
          <i class="fas fa-plus"></i> Add Articles
        </a>
      </div>
    `;
  },

  // Show error message
  showErrorMessage(container) {
    container.innerHTML = `
      <div class="error-state">
        <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: var(--danger); margin-bottom: 1rem;"></i>
        <h3>Error Loading Articles</h3>
        <p>Failed to load articles. Please try again.</p>
        <button onclick="CategoryPage.loadArticles()" class="btn btn-primary" style="margin-top: 1rem;">
          <i class="fas fa-refresh"></i> Retry
        </button>
      </div>
    `;
  },
  
  // Apply date filter
  applyDateFilter(articles) {
    if (this.currentFilter === 'all') return articles;
    
    const now = new Date();
    const filterDate = new Date();
    
    switch (this.currentFilter) {
      case 'today':
        filterDate.setHours(0, 0, 0, 0);
        break;
      case 'week':
        filterDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        filterDate.setMonth(now.getMonth() - 1);
        break;
      default:
        return articles;
    }
    
    return articles.filter(article => new Date(article.publishDate) >= filterDate);
  },
  
  // Apply sorting
  applySorting(articles) {
    switch (this.currentSort) {
      case 'latest':
        return articles.sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
      case 'popular':
        return articles.sort((a, b) => (b.views || 0) - (a.views || 0));
      case 'trending':
        return articles.filter(article => article.trending).concat(
          articles.filter(article => !article.trending)
        );
      default:
        return articles;
    }
  },
  
  // Create article card - ADMIN PANEL DATA
  createArticleCard(article) {
    // Default placeholder images based on category
    const defaultImages = {
      'business': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop',
      'technology': 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=250&fit=crop',
      'sports': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=250&fit=crop',
      'international': 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=400&h=250&fit=crop',
      'national': 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=400&h=250&fit=crop',
      'entertainment': 'https://images.unsplash.com/photo-1489599735734-79b4169c2a78?w=400&h=250&fit=crop',
      'default': 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=250&fit=crop'
    };

    // Safe image URL handling - same as homepage
    let imageUrl = defaultImages.default;
    if (article.featuredImage) {
      if (typeof article.featuredImage === 'string') {
        try {
          const imageData = JSON.parse(article.featuredImage);
          imageUrl = imageData.url || defaultImages.default;
        } catch (e) {
          imageUrl = article.featuredImage || defaultImages.default;
        }
      } else if (article.featuredImage.url) {
        imageUrl = article.featuredImage.url;
      }
    }

    // Fallback to category-specific image if no featured image
    if (!imageUrl || imageUrl === defaultImages.default) {
      imageUrl = defaultImages[article.categorySlug] || defaultImages[article.category] || defaultImages.default;
    }

    const categoryName = article.category_name || article.category || 'News';
    const authorName = article.author_name || article.author?.name || 'NewsPortal';
    const publishDate = article.publishedAt || article.publishDate || article.createdAt;
    const excerpt = article.excerpt || 'Read more about this news article...';

    return `
      <article class="news-card">
        <div class="news-card-image">
          <img src="${imageUrl}" alt="${article.title}" loading="lazy" onerror="this.src='assets/images/placeholder.jpg'">
          <span class="news-card-category">${categoryName}</span>
          ${article.isTrending || article.trending ? '<span class="trending-badge"><i class="fas fa-fire"></i></span>' : ''}
          ${article.isBreaking || article.breaking ? '<span class="breaking-badge"><i class="fas fa-bolt"></i></span>' : ''}
        </div>
        <div class="news-card-content">
          <h3 class="news-card-title">
            <a href="article.html?slug=${article.slug}">${article.title}</a>
          </h3>
          <p class="news-card-excerpt">${excerpt}</p>
          <div class="news-card-meta">
            <div class="news-card-author">
              <i class="fas fa-user"></i>
              <span>${authorName}</span>
            </div>
            <div class="news-card-date">
              <i class="fas fa-clock"></i>
              <span>${this.formatDate(publishDate)}</span>
            </div>
            ${article.views ? `<div class="news-card-views"><i class="fas fa-eye"></i><span>${article.views} views</span></div>` : ''}
          </div>
        </div>
      </article>
    `;
  },

  // Format date for display
  formatDate(dateString) {
    if (!dateString) return 'Recently';

    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;

      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Recently';
    }
  },
  
  // Update load more button
  updateLoadMoreButton(articlesCount) {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (!loadMoreBtn) return;
    
    const totalArticles = DataManager.getArticlesByCategory(this.currentCategory).length;
    
    if (articlesCount >= totalArticles) {
      loadMoreBtn.style.display = 'none';
    } else {
      loadMoreBtn.style.display = 'block';
    }
  },
  
  // Load more articles
  loadMoreArticles() {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.articlesLoaded += 6;
    
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
      loadMoreBtn.textContent = LanguageManager.getTranslation('loading');
      loadMoreBtn.disabled = true;
    }
    
    // Simulate loading delay
    setTimeout(() => {
      this.loadArticles();
      
      if (loadMoreBtn) {
        loadMoreBtn.textContent = LanguageManager.getTranslation('load_more');
        loadMoreBtn.disabled = false;
      }
      
      this.isLoading = false;
    }, 1000);
  },
  
  // Handle filter change
  handleFilterChange(filterType, value) {
    if (filterType === 'date') {
      this.currentFilter = value;
    } else if (filterType === 'sort') {
      this.currentSort = value;
    }
    
    // Reset articles loaded count
    this.articlesLoaded = 12;
    
    // Reload articles
    this.loadArticles();
  },
  
  // Bind event listeners
  bindEvents() {
    // Date filter
    const dateFilter = document.getElementById('dateFilter');
    if (dateFilter) {
      dateFilter.addEventListener('change', (e) => {
        this.handleFilterChange('date', e.target.value);
      });
    }
    
    // Sort filter
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
      sortBy.addEventListener('change', (e) => {
        this.handleFilterChange('sort', e.target.value);
      });
    }
    
    // Load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => this.loadMoreArticles());
    }
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput && searchBtn) {
      searchBtn.addEventListener('click', () => this.performSearch());
      
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.performSearch();
        }
      });
    }
  },
  
  // Perform search within category
  performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchQuery = searchInput?.value.trim();
    
    if (!searchQuery) return;
    
    const results = DataManager.searchArticles(searchQuery, this.currentCategory);
    const container = document.getElementById('articlesGrid');
    
    if (container) {
      if (results.length === 0) {
        container.innerHTML = `
          <div class="no-results">
            <i class="fas fa-search" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
            <h3>${LanguageManager.getTranslation('no_articles')}</h3>
            <p>No articles found matching "${searchQuery}" in this category.</p>
            <button class="btn btn-secondary" onclick="CategoryPage.clearSearch()">Clear Search</button>
          </div>
        `;
      } else {
        container.innerHTML = results.map(article => this.createArticleCard(article)).join('');
      }
    }
    
    // Hide load more button during search
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
      loadMoreBtn.style.display = 'none';
    }
  },
  
  // Clear search
  clearSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.value = '';
    }
    
    this.loadArticles();
  }
};

// Initialize category page when DOM is loaded - ADMIN PANEL CONTROLLED
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🔄 Category page loading - Admin Panel Controlled');

  // Initialize NewsAPI first
  if (typeof newsAPI === 'undefined') {
    console.error('❌ NewsAPI not loaded');
    return;
  }

  // Initialize language manager if available
  if (typeof LanguageManager !== 'undefined') {
    LanguageManager.init();
  }

  // Initialize category page
  await CategoryPage.init();

  // Listen for language changes
  document.addEventListener('languageChanged', async () => {
    await CategoryPage.updatePageTitle();
    await CategoryPage.loadArticles();
  });

  console.log('✅ Category page initialized - All content from admin panel');
});

// Export for global use
window.CategoryPage = CategoryPage;
