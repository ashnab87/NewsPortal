// ===== TRENDING PAGE FUNCTIONALITY =====

// Trending page state
const TrendingState = {
  currentCategory: 'all',
  currentSort: 'trending',
  currentView: 'grid',
  articlesLoaded: 12,
  articlesPerLoad: 6
};

// Main trending page manager
const TrendingPage = {
  async init() {
    await this.loadTrendingArticles();
    await this.updateStats();
    this.bindEvents();
    this.initializeFilters();
    this.initScrollProgress();
    this.initFloatingActions();
    this.initSearchMini();
    this.initActiveFilters();
    this.initLanguageSwitcher();
  },

  // Load and display trending articles
  async loadTrendingArticles() {
    const container = document.getElementById('trendingArticlesGrid');
    if (!container) return;

    // Show loading state
    container.innerHTML = this.getLoadingHTML();

    let articles = [];

    try {
      console.log('🔄 Loading trending articles from admin panel...');

      // Clear cache to ensure fresh data
      if (newsAPI && newsAPI.cache) {
        newsAPI.cache.clear();
        console.log('🗑️ Cleared API cache for fresh data');
      }

      // Get trending articles from admin panel
      const response = await newsAPI.getTrendingArticles();
      console.log('📡 Trending API response:', response);

      if (response.success && response.data.length > 0) {
        console.log('✅ Found trending articles from admin panel:', response.data.length);
        articles = response.data.map(article => ({
          id: article.id,
          title: { en: article.title, ne: article.title },
          excerpt: { en: article.excerpt || article.content?.substring(0, 200) + '...', ne: article.excerpt || article.content?.substring(0, 200) + '...' },
          content: { en: article.content, ne: article.content },
          image: article.featured_image || '/assets/images/default-news.jpg',
          category: article.category_name || 'general',
          author: { name: article.author_name || article.author || 'NewsPortal' },
          publishDate: new Date(article.created_at || article.published_at),
          views: article.views || Math.floor(Math.random() * 1000) + 100,
          likes: article.likes || Math.floor(Math.random() * 100) + 10,
          readingTime: Math.ceil((article.content?.length || 1000) / 200),
          slug: article.slug
        }));
      } else {
        console.log('⚠️ No trending articles found in admin panel, using static data...');
        articles = DataManager.getTrendingArticles();
      }

      // Apply category filter
      if (TrendingState.currentCategory !== 'all') {
        articles = articles.filter(article => article.category === TrendingState.currentCategory);
      }
    } catch (error) {
      console.error('❌ Error loading trending articles from admin panel:', error);
      // Fallback to static data
      articles = DataManager.getTrendingArticles();

      // Apply category filter
      if (TrendingState.currentCategory !== 'all') {
        articles = articles.filter(article => article.category === TrendingState.currentCategory);
      }
    }

    // Apply sorting
    articles = this.sortArticles(articles, TrendingState.currentSort);

    // Limit articles for pagination
    const displayArticles = articles.slice(0, TrendingState.articlesLoaded);

    // Update view
    this.updateView(container, displayArticles);
    this.updateLoadMoreButton(displayArticles.length, articles.length);
  },

  // Sort articles based on criteria
  sortArticles(articles, sortBy) {
    switch (sortBy) {
      case 'views':
        return articles.sort((a, b) => (b.views || 0) - (a.views || 0));
      case 'likes':
        return articles.sort((a, b) => (b.likes || 0) - (a.likes || 0));
      case 'recent':
        return articles.sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
      case 'trending':
      default:
        // Sort by a combination of views, likes, and recency
        return articles.sort((a, b) => {
          const scoreA = this.calculateTrendingScore(a);
          const scoreB = this.calculateTrendingScore(b);
          return scoreB - scoreA;
        });
    }
  },

  // Calculate trending score
  calculateTrendingScore(article) {
    const views = article.views || 0;
    const likes = article.likes || 0;
    const hoursOld = (Date.now() - new Date(article.publishDate)) / (1000 * 60 * 60);
    const recencyFactor = Math.max(0, 1 - (hoursOld / 168)); // Decay over a week
    
    return (views * 0.4 + likes * 0.3 + recencyFactor * 1000 * 0.3);
  },

  // Update view based on current view mode
  updateView(container, articles) {
    container.className = `trending-articles-grid ${TrendingState.currentView}-view`;
    
    if (articles.length === 0) {
      container.innerHTML = this.getEmptyStateHTML();
      return;
    }

    container.innerHTML = articles.map((article, index) => 
      this.createTrendingCard(article, index + 1)
    ).join('');
  },

  // Create trending card HTML
  createTrendingCard(article, rank) {
    const currentLang = LanguageManager.getCurrentLanguage();
    const title = article.title[currentLang] || article.title.en;
    const excerpt = article.excerpt[currentLang] || article.excerpt.en;
    const categoryName = LanguageManager.getTranslation(article.category);
    
    return `
      <article class="trending-card">
        <div class="trending-card-image">
          <img src="${article.image}" alt="${title}" loading="lazy">
          <div class="trending-badge">
            <i class="fas fa-fire"></i>
            <span data-translate="trending">Trending</span>
          </div>
          <div class="trending-rank">${rank}</div>
          <div class="category-tag">${categoryName}</div>
        </div>
        <div class="trending-card-content">
          <h3 class="trending-card-title">
            <a href="article.html?id=${article.id}">${title}</a>
          </h3>
          <p class="trending-card-excerpt">${excerpt}</p>
          <div class="trending-card-meta">
            <div class="author-info">
              <span>${article.author?.name || 'NewsPortal'}</span>
            </div>
            <div class="publish-date">
              ${LanguageManager.formatRelativeTime(article.publishDate)}
            </div>
          </div>
          <div class="trending-card-stats">
            <div class="stat">
              <i class="fas fa-eye"></i>
              <span>${this.formatNumber(article.views || 0)}</span>
            </div>
            <div class="stat">
              <i class="fas fa-heart"></i>
              <span>${this.formatNumber(article.likes || 0)}</span>
            </div>
            <div class="stat">
              <i class="fas fa-clock"></i>
              <span>${article.readingTime || 5} min</span>
            </div>
            <div class="stat">
              <i class="fas fa-share"></i>
              <span>${this.formatNumber(Math.floor(Math.random() * 100))}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  },

  // Format numbers for display
  formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  },

  // Update statistics
  async updateStats() {
    let trendingArticles = [];
    let totalViews = 0;

    try {
      // Get trending articles from admin panel
      const response = await newsAPI.getTrendingArticles();

      if (response.success && response.data.length > 0) {
        trendingArticles = response.data.map(article => ({
          views: article.views || Math.floor(Math.random() * 1000) + 100,
          likes: article.likes || Math.floor(Math.random() * 100) + 10
        }));
      } else {
        // Fallback to static data
        trendingArticles = DataManager.getTrendingArticles();
      }

      totalViews = trendingArticles.reduce((sum, article) => sum + (article.views || 0), 0);
    } catch (error) {
      console.error('Error loading trending stats:', error);
      trendingArticles = DataManager.getTrendingArticles();
      totalViews = trendingArticles.reduce((sum, article) => sum + (article.views || 0), 0);
    }
    
    const totalCountElement = document.getElementById('totalTrendingCount');
    const totalViewsElement = document.getElementById('totalViewsCount');
    
    if (totalCountElement) {
      totalCountElement.textContent = trendingArticles.length;
    }
    
    if (totalViewsElement) {
      totalViewsElement.textContent = this.formatNumber(totalViews);
    }
  },

  // Update load more button
  updateLoadMoreButton(displayedCount, totalCount) {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (!loadMoreBtn) return;

    if (displayedCount >= totalCount) {
      loadMoreBtn.style.display = 'none';
    } else {
      loadMoreBtn.style.display = 'block';
    }
  },

  // Initialize filters
  initializeFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const sortBy = document.getElementById('sortBy');
    
    if (categoryFilter) {
      categoryFilter.value = TrendingState.currentCategory;
    }
    
    if (sortBy) {
      sortBy.value = TrendingState.currentSort;
    }
  },

  // Bind event listeners
  bindEvents() {
    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
      categoryFilter.addEventListener('change', async (e) => {
        TrendingState.currentCategory = e.target.value;
        TrendingState.articlesLoaded = 12; // Reset pagination
        await this.loadTrendingArticles();
      });
    }

    // Sort filter
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
      sortBy.addEventListener('change', async (e) => {
        TrendingState.currentSort = e.target.value;
        TrendingState.articlesLoaded = 12; // Reset pagination
        await this.loadTrendingArticles();
      });
    }

    // View toggle
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
      btn.addEventListener('click', async () => {
        viewButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        TrendingState.currentView = btn.dataset.view;
        await this.loadTrendingArticles();
      });
    });

    // Load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', async () => {
        TrendingState.articlesLoaded += TrendingState.articlesPerLoad;
        await this.loadTrendingArticles();
      });
    }

    // Search functionality
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn && searchInput) {
      searchBtn.addEventListener('click', () => this.performSearch());
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.performSearch();
        }
      });
    }
  },

  // Perform search
  performSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput?.value.trim();
    
    if (!query) return;
    
    // Redirect to main page with search query
    window.location.href = `index.html?search=${encodeURIComponent(query)}`;
  },

  // Get loading HTML
  getLoadingHTML() {
    return `
      <div class="loading">
        <i class="fas fa-spinner"></i>
        <p data-translate="loading">Loading trending articles...</p>
      </div>
    `;
  },

  // Get empty state HTML
  getEmptyStateHTML() {
    const currentLang = LanguageManager.getCurrentLanguage();
    const message = currentLang === 'ne'
      ? 'यस श्रेणीमा कुनै ट्रेन्डिङ लेखहरू फेला परेनन्।'
      : 'No trending articles found in this category.';

    return `
      <div class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-search"></i>
        </div>
        <h3 data-translate="no_articles_found">No Articles Found</h3>
        <p>${message}</p>
        <button class="reset-filters-btn">Reset Filters</button>
      </div>
    `;
  },

  // Initialize scroll progress bar
  initScrollProgress() {
    const progressBar = document.getElementById('progressBar');
    if (!progressBar) return;

    window.addEventListener('scroll', () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      progressBar.style.width = scrolled + '%';
    });
  },

  // Initialize floating action buttons
  initFloatingActions() {
    const scrollToTopBtn = document.getElementById('scrollToTop');
    const refreshBtn = document.getElementById('refreshBtn');

    if (scrollToTopBtn) {
      // Initially hide the button
      scrollToTopBtn.style.opacity = '0';
      scrollToTopBtn.style.pointerEvents = 'none';

      // Show button when scrolled down
      window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
          scrollToTopBtn.style.opacity = '1';
          scrollToTopBtn.style.pointerEvents = 'auto';
        } else {
          scrollToTopBtn.style.opacity = '0';
          scrollToTopBtn.style.pointerEvents = 'none';
        }
      });

      // Scroll to top when clicked
      scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        // Add rotation animation
        refreshBtn.classList.add('rotating');

        // Reload trending articles
        await this.loadTrendingArticles();

        // Remove animation after 1 second
        setTimeout(() => {
          refreshBtn.classList.remove('rotating');
        }, 1000);
      });
    }
  },

  // Initialize mini search
  initSearchMini() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');

    if (searchInput && searchBtn) {
      searchBtn.addEventListener('click', () => {
        this.performSearch(searchInput.value);
      });

      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.performSearch(searchInput.value);
        }
      });
    }
  },

  // Initialize active filters
  initActiveFilters() {
    const clearFiltersBtn = document.querySelector('.clear-filters');

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', async () => {
        // Reset filters
        TrendingState.currentCategory = 'all';
        TrendingState.currentSort = 'trending';

        // Update UI
        const categoryFilter = document.getElementById('categoryFilter');
        const sortBy = document.getElementById('sortBy');

        if (categoryFilter) categoryFilter.value = 'all';
        if (sortBy) sortBy.value = 'trending';

        // Reload articles
        await this.loadTrendingArticles();

        // Update active filters
        this.updateActiveFilters();
      });
    }

    // Initial active filters
    this.updateActiveFilters();
  },

  // Update active filters
  updateActiveFilters(customFilters) {
    const filterTags = document.querySelector('.filter-tags');
    if (!filterTags) return;

    // Clear existing tags
    filterTags.innerHTML = '';

    if (customFilters) {
      // Add custom filters
      customFilters.forEach(filter => {
        const tag = document.createElement('span');
        tag.className = 'filter-tag';
        tag.innerHTML = `${filter} <i class="fas fa-times"></i>`;
        filterTags.appendChild(tag);
      });
    } else {
      // Add category filter
      let categoryText = 'All Categories';
      if (TrendingState.currentCategory !== 'all') {
        categoryText = document.querySelector(`#categoryFilter option[value="${TrendingState.currentCategory}"]`)?.textContent || TrendingState.currentCategory;
      }

      const categoryTag = document.createElement('span');
      categoryTag.className = 'filter-tag';
      categoryTag.innerHTML = `${categoryText} <i class="fas fa-times"></i>`;
      filterTags.appendChild(categoryTag);

      // Add sort filter
      let sortText = 'Most Trending';
      if (TrendingState.currentSort !== 'trending') {
        sortText = document.querySelector(`#sortBy option[value="${TrendingState.currentSort}"]`)?.textContent || TrendingState.currentSort;
      }

      const sortTag = document.createElement('span');
      sortTag.className = 'filter-tag';
      sortTag.innerHTML = `${sortText} <i class="fas fa-times"></i>`;
      filterTags.appendChild(sortTag);
    }
  },

  // Initialize language switcher
  initLanguageSwitcher() {
    const langToggle = document.getElementById('langToggle');
    const langToggleNe = document.getElementById('langToggleNe');

    if (langToggle && langToggleNe) {
      langToggle.addEventListener('click', () => {
        this.switchLanguage('en');
        langToggle.classList.add('active');
        langToggleNe.classList.remove('active');
      });

      langToggleNe.addEventListener('click', () => {
        this.switchLanguage('ne');
        langToggleNe.classList.add('active');
        langToggle.classList.remove('active');
      });
    }
  },

  // Switch language
  async switchLanguage(lang) {
    // Update language in localStorage
    localStorage.setItem('selectedLanguage', lang);

    // Update page content based on language
    if (typeof LanguageManager !== 'undefined') {
      LanguageManager.setLanguage(lang);
    }

    // Reload articles with new language
    await this.loadTrendingArticles();
    await this.updateStats();
  }
};

// Initialize trending page when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
  await TrendingPage.init();
});

// Export for global use
window.TrendingPage = TrendingPage;

// Global function to force refresh trending articles
window.refreshTrendingArticles = async function() {
  console.log('🔄 Force refreshing trending articles...');
  if (window.newsAPI) {
    window.newsAPI.clearCache();
  }
  if (window.TrendingPage) {
    await window.TrendingPage.loadTrendingArticles();
  }
  console.log('✅ Trending articles refreshed');
};
