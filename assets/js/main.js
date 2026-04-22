// ===== MAIN APPLICATION JAVASCRIPT =====

// Application state
const AppState = {
  currentTheme: localStorage.getItem('newsportal-theme') || 'light',
  currentLanguage: localStorage.getItem('newsportal-language') || 'en',
  currentCategory: 'all',
  articlesLoaded: 12,
  searchQuery: '',
  isLoading: false
};

// Theme management
const ThemeManager = {
  init() {
    this.setTheme(AppState.currentTheme);
    this.bindEvents();
  },

  setTheme(theme) {
    AppState.currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('newsportal-theme', theme);
    this.updateThemeToggle();
  },

  toggleTheme() {
    const newTheme = AppState.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  },

  updateThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const icon = themeToggle?.querySelector('i');

    if (icon) {
      icon.className = AppState.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';

      // Add active state for dark theme
      if (AppState.currentTheme === 'dark') {
        themeToggle.classList.add('active');
      } else {
        themeToggle.classList.remove('active');
      }
    }
  },

  bindEvents() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => this.toggleTheme());
    }
  }
};

// Mobile menu management
const MobileMenu = {
  init() {
    this.bindEvents();
    this.handleOrientationChange();
  },

  bindEvents() {
    const mobileToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');

    if (mobileToggle && navMenu) {
      // Enhanced click handler with touch support
      mobileToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggleMenu();
      });

      // Touch events for better mobile responsiveness
      mobileToggle.addEventListener('touchstart', (e) => {
        e.preventDefault();
        mobileToggle.style.transform = 'scale(0.95)';
      }, { passive: false });

      mobileToggle.addEventListener('touchend', (e) => {
        e.preventDefault();
        mobileToggle.style.transform = '';
      }, { passive: false });

      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!mobileToggle.contains(e.target) && !navMenu.contains(e.target)) {
          this.closeMenu();
        }
      });

      // Close menu when clicking on navigation links (except dropdown parent)
      const navLinks = navMenu.querySelectorAll('.nav-link');
      navLinks.forEach(link => {
        // Don't close menu when clicking on Categories parent link
        if (!link.closest('.dropdown') || link.closest('.dropdown-menu')) {
          link.addEventListener('click', () => {
            setTimeout(() => this.closeMenu(), 150);
          });
        }
      });

      // Close menu when clicking on dropdown menu items
      const dropdownLinks = navMenu.querySelectorAll('.dropdown-menu a');
      dropdownLinks.forEach(link => {
        link.addEventListener('click', () => {
          setTimeout(() => this.closeMenu(), 150);
        });
      });

      // Close menu on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
          this.closeMenu();
        }
      });

      // Setup accessibility attributes
      mobileToggle.setAttribute('aria-label', 'Toggle navigation menu');
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.setAttribute('role', 'button');
    }
  },

  toggleMenu() {
    const mobileToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');

    if (!mobileToggle || !navMenu) return;

    const isOpen = navMenu.classList.contains('active');

    if (isOpen) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  },

  openMenu() {
    const mobileToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');

    if (navMenu && mobileToggle) {
      navMenu.classList.add('active');
      mobileToggle.classList.add('active');
      mobileToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';

      // Focus first menu item for accessibility
      const firstLink = navMenu.querySelector('.nav-link');
      if (firstLink) {
        setTimeout(() => firstLink.focus(), 100);
      }
    }
  },

  closeMenu() {
    const mobileToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');

    if (navMenu && mobileToggle) {
      navMenu.classList.remove('active');
      mobileToggle.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  },

  handleOrientationChange() {
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.closeMenu();
      }, 100);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024) {
        this.closeMenu();
      }
    });
  }
};

// Breaking news ticker
const BreakingNewsTicker = {
  init() {
    this.loadBreakingNews();
    this.startTicker();
    this.bindEvents();

    // Auto-refresh breaking news every 3 minutes
    this.refreshInterval = setInterval(() => {
      console.log('🔄 Auto-refreshing breaking news...');
      this.loadBreakingNews();
    }, 3 * 60 * 1000); // 3 minutes
  },

  // Cleanup method
  destroy() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
    if (this.tickerInterval) {
      clearInterval(this.tickerInterval);
      this.tickerInterval = null;
    }
  },

  async loadBreakingNews() {
    const tickerContent = document.getElementById('breakingNewsTicker');
    if (!tickerContent) return;

    try {
      const response = await newsAPI.getBreakingNews();
      if (response.success && response.data.length > 0) {
        console.log('✅ Loading breaking news from admin panel:', response.data.length, 'articles');
        tickerContent.innerHTML = response.data.map(news => {
          const transformedNews = newsAPI.transformArticle(news);
          return `<a href="#" class="ticker-item ${transformedNews.categorySlug}" data-news-slug="${transformedNews.slug}" data-category="${transformedNews.categorySlug}">${transformedNews.title}</a>`;
        }).join('');
      } else {
        console.log('⚠️ No breaking news found in admin panel');
        tickerContent.innerHTML = `<span class="ticker-item no-breaking">No breaking news available - Please add from admin panel</span>`;
      }
    } catch (error) {
      console.error('❌ Error loading breaking news from admin panel:', error);
      tickerContent.innerHTML = `<span class="ticker-item no-breaking">Error loading breaking news - Please check admin panel</span>`;
    }
  },

  bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('ticker-item')) {
        e.preventDefault();
        const newsSlug = e.target.getAttribute('data-news-slug');
        const newsId = e.target.getAttribute('data-news-id');
        const category = e.target.getAttribute('data-category');

        // Navigate to the article or category page
        if (newsSlug) {
          // Use slug for new API articles
          window.location.href = `article.html?slug=${newsSlug}`;
        } else if (newsId) {
          // Fallback for static data articles
          const article = DataManager.getArticleById(newsId);
          if (article) {
            window.location.href = `article.html?id=${newsId}`;
          } else {
            window.location.href = `category.html?category=${category}`;
          }
        }
      }
    });
  },

  startTicker() {
    // Ticker animation is handled by CSS
    // This method can be extended for dynamic updates
  }
};

// Featured article management
const FeaturedArticle = {
  init() {
    this.loadFeaturedArticle();
  },

  async loadFeaturedArticle() {
    const featuredContainer = document.getElementById('featuredArticle');
    if (!featuredContainer) {
      console.error('❌ Featured article container not found');
      return;
    }

    try {
      console.log('🔄 Loading featured article from API...');
      const response = await newsAPI.getFeaturedArticles();
      console.log('📡 Featured API Response:', response);

      if (response.success && response.data.length > 0) {
        console.log('✅ Using featured API data from admin panel:', response.data.length, 'articles');
        const article = newsAPI.transformArticle(response.data[0]);
        console.log('🎯 Transformed featured article:', article);
        this.renderFeaturedArticle(article, featuredContainer);
      } else {
        console.log('⚠️ No featured articles found in admin panel');
        this.showNoFeaturedMessage(featuredContainer);
      }
    } catch (error) {
      console.error('❌ Error loading featured article from admin panel:', error);
      this.showNoFeaturedMessage(featuredContainer);
    }
  },

  showNoFeaturedMessage(container) {
    container.innerHTML = `
      <div class="no-featured-message">
        <div class="no-content-icon">📰</div>
        <h3>No Featured Articles</h3>
        <p>Please add featured articles from the admin panel</p>
        <a href="/admin" class="btn btn-primary">Go to Admin Panel</a>
      </div>
    `;
  },

  renderFeaturedArticle(article, container) {
    console.log('🎨 Rendering featured article:', article);

    // Handle featured image - it might be a JSON string or direct URL
    let imageUrl = '';
    if (article.featuredImage) {
      console.log('🖼️ Featured image data:', article.featuredImage);
      if (typeof article.featuredImage === 'string') {
        try {
          const imageData = JSON.parse(article.featuredImage);
          imageUrl = imageData.url;
          console.log('🎯 Parsed image URL from JSON:', imageUrl);
        } catch (e) {
          // If it's not JSON, treat as direct URL
          imageUrl = article.featuredImage;
          console.log('🎯 Using direct image URL:', imageUrl);
        }
      } else if (article.featuredImage.url) {
        imageUrl = article.featuredImage.url;
        console.log('🎯 Using image URL from object:', imageUrl);
      }
    } else {
      console.log('⚠️ No featuredImage found in article data');
    }

    // Fallback image if none provided
    if (!imageUrl) {
      imageUrl = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=500&fit=crop';
    }

    container.innerHTML = `
      <div class="featured-article-image">
        <img src="${imageUrl}" alt="${article.title}" loading="lazy">
        <div class="featured-article-actions">
          <button class="voice-play-btn featured" data-article-id="${article.id}" title="Play Audio">
            <i class="fas fa-play"></i>
          </button>
        </div>
      </div>
      <div class="featured-article-overlay"></div>
      <div class="featured-article-content">
        <span class="featured-article-category">${article.category || article.category_name}</span>
        <h2 class="featured-article-title">
          <a href="article.html?slug=${article.slug}">${article.title}</a>
        </h2>
        <p class="featured-article-excerpt">${article.excerpt}</p>
        <div class="featured-article-meta">
          <span>${article.author?.name || article.author_name || 'NewsPortal'}</span>
          <span>${new Date(article.publishedAt || article.publishDate).toLocaleDateString()}</span>
          <span>${article.views || 0} views</span>
        </div>
      </div>
    `;
  },

  renderFeaturedArticleStatic(article, currentLang, container) {

    // Default placeholder images for featured articles
    const defaultFeaturedImages = {
      'business': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=500&fit=crop',
      'technology': 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=500&fit=crop',
      'sports': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=500&fit=crop',
      'international': 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&h=500&fit=crop',
      'national': 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&h=500&fit=crop',
      'entertainment': 'https://images.unsplash.com/photo-1489599735734-79b4169c2a78?w=800&h=500&fit=crop',
      'default': 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=500&fit=crop'
    };

    // Use article image or fallback to category-specific placeholder
    const imageUrl = article.image || defaultFeaturedImages[article.category] || defaultFeaturedImages.default;
    const imageAlt = article.imageAlt ? article.imageAlt[currentLang] : article.title[currentLang];

    container.innerHTML = `
      <div class="featured-article-image">
        <img src="${imageUrl}" alt="${imageAlt}">
        <div class="featured-article-actions">
          <button class="voice-play-btn featured" data-article-id="${article.id}" title="${LanguageManager.getTranslation('play_audio') || 'Play Audio'}">
            <i class="fas fa-play"></i>
          </button>
        </div>
      </div>
      <div class="featured-article-overlay"></div>
      <div class="featured-article-content">
        <span class="featured-article-category">${LanguageManager.getTranslation(article.category)}</span>
        <h2 class="featured-article-title">
          <a href="article.html?id=${article.id}">${article.title[currentLang]}</a>
        </h2>
        <p class="featured-article-excerpt">${article.excerpt[currentLang]}</p>
        <div class="featured-article-meta">
          <span>${article.author ? article.author.name : 'NewsPortal'}</span>
          <span>${LanguageManager.formatRelativeTime(article.publishDate)}</span>
          <span>${LanguageManager.getReadingTimeText(article.readingTime)}</span>
        </div>
      </div>
    `;
  }
};

// News grid management
const NewsGrid = {
  init() {
    this.loadTrendingNews();
    this.loadLatestNews();
    this.bindFilterEvents();
  },

  async loadTrendingNews() {
    const container = document.getElementById('trendingNews');
    if (!container) return;

    try {
      console.log('🔄 Loading trending news from admin panel...');

      // Clear cache to ensure fresh data
      if (newsAPI && newsAPI.cache) {
        newsAPI.cache.clear();
        console.log('🗑️ Cleared API cache for fresh data');
      }

      const response = await newsAPI.getTrendingArticles();
      console.log('📡 Main page trending API response:', response);
      console.log('📡 Trending API Response:', response);

      if (response.success && response.data.length > 0) {
        console.log('✅ Found', response.data.length, 'trending articles from admin panel');
        const articles = response.data.slice(0, 6).map(article => {
          const transformed = newsAPI.transformArticle(article);
          console.log('🎯 Transformed trending article:', transformed);
          return transformed;
        });
        console.log('🎨 Creating trending news cards...');
        container.innerHTML = articles.map(article => this.createNewsCard(article, true)).join('');
        console.log('✅ Trending news cards created successfully');
      } else {
        console.log('⚠️ No trending articles found in admin panel');
        this.showNoContentMessage(container, 'trending');
      }
    } catch (error) {
      console.error('❌ Error loading trending news from admin panel:', error);
      this.showNoContentMessage(container, 'trending');
    }
  },

  async loadLatestNews() {
    const container = document.getElementById('latestNewsGrid');
    if (!container) return;

    try {
      console.log('🔄 Loading latest news from API...');
      const response = await newsAPI.getArticles({ limit: AppState.articlesLoaded });
      console.log('📡 API Response:', response);

      if (response.success && response.data.length > 0) {
        console.log('✅ Loading latest articles from admin panel:', response.data.length, 'articles');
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

        container.innerHTML = articles.map(article => this.createNewsCard(article, true)).join('');
      } else {
        console.log('⚠️ No latest articles found in admin panel');
        this.showNoContentMessage(container, 'latest');
      }
    } catch (error) {
      console.error('❌ Error loading latest news from admin panel:', error);
      this.showNoContentMessage(container, 'latest');
    }
  },



  createNewsCard(article, isFromAPI = false) {
    const currentLang = LanguageManager.getCurrentLanguage();
    const articleId = isFromAPI ? `api-${article.slug}` : article.id;
    const isBookmarked = BookmarkManager.isBookmarked(articleId);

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

    if (isFromAPI) {
      // Handle API data structure - ADMIN PANEL ARTICLES
      console.log('🎨 Creating news card for admin panel article:', article);

      // Safe image URL handling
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

      // Safe author handling
      const authorName = article.author?.name || article.author_name || 'NewsPortal';

      // Safe date handling
      const publishDate = article.publishedAt || article.publishDate || article.createdAt || new Date().toISOString();

      // Safe content length calculation
      let readingTime = '2 min read';
      if (article.content && typeof article.content === 'string') {
        const wordCount = article.content.split(' ').length;
        readingTime = `${Math.ceil(wordCount / 200)} min read`;
      }

      return `
        <article class="news-card">
          <div class="news-card-image">
            <img src="${imageUrl}" alt="${article.title}" loading="lazy" onerror="this.src='${defaultImages.default}'">
            <span class="news-card-category">${article.category || 'News'}</span>
            <div class="news-card-actions">
              <button class="bookmark-btn ${isBookmarked ? 'bookmarked' : ''}" data-article-id="${articleId}" title="Bookmark">
                <i class="${isBookmarked ? 'fas' : 'far'} fa-bookmark"></i>
              </button>
              <button class="voice-play-btn" data-article-id="${articleId}" title="Play Audio">
                <i class="fas fa-play"></i>
              </button>
            </div>
          </div>
          <div class="news-card-content">
            <h3 class="news-card-title">
              <a href="article.html?slug=${article.slug}">${article.title}</a>
            </h3>
            <p class="news-card-excerpt">${article.excerpt || 'Read more about this article...'}</p>
            <div class="news-card-meta">
              <div class="news-card-author">
                <span>${authorName}</span>
              </div>
              <div class="news-card-date">${new Date(publishDate).toLocaleDateString()}</div>
              <div class="news-card-reading-time">${readingTime}</div>
            </div>
          </div>
        </article>
      `;
    } else {
      // Handle static data structure
      const imageUrl = article.image || defaultImages[article.category] || defaultImages.default;
      const imageAlt = article.imageAlt ? article.imageAlt[currentLang] : article.title[currentLang];

      return `
        <article class="news-card">
          <div class="news-card-image">
            <img src="${imageUrl}" alt="${imageAlt}" loading="lazy">
            <span class="news-card-category">${LanguageManager.getTranslation(article.category)}</span>
            <div class="news-card-actions">
              <button class="bookmark-btn ${isBookmarked ? 'bookmarked' : ''}" data-article-id="${article.id}" title="${LanguageManager.getTranslation('bookmark')}">
                <i class="${isBookmarked ? 'fas' : 'far'} fa-bookmark"></i>
              </button>
              <button class="voice-play-btn" data-article-id="${article.id}" title="${LanguageManager.getTranslation('play_audio') || 'Play Audio'}">
                <i class="fas fa-play"></i>
              </button>
            </div>
          </div>
          <div class="news-card-content">
            <h3 class="news-card-title">
              <a href="article.html?id=${article.id}">${article.title[currentLang]}</a>
            </h3>
            <p class="news-card-excerpt">${article.excerpt[currentLang]}</p>
            <div class="news-card-meta">
              <div class="news-card-author">
                <span>${article.author ? article.author.name : 'NewsPortal'}</span>
              </div>
              <div class="news-card-date">${LanguageManager.formatRelativeTime(article.publishDate || article.timestamp)}</div>
              <div class="news-card-reading-time">${LanguageManager.getReadingTimeText(article.readingTime)}</div>
            </div>
          </div>
        </article>
      `;
    }
  },

  bindFilterEvents() {
    const filterTabs = document.querySelectorAll('.filter-tab');

    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Remove active class from all tabs
        filterTabs.forEach(t => t.classList.remove('active'));
        // Add active class to clicked tab
        tab.classList.add('active');

        // Get category and filter articles
        const category = tab.getAttribute('data-category');
        this.filterArticles(category);
      });
    });
  },

  async filterArticles(category) {
    AppState.currentCategory = category;
    const container = document.getElementById('latestNewsGrid');
    if (!container) return;

    console.log('🔄 Filtering articles by category from admin panel:', category);

    try {
      // Load articles from admin panel by category
      const response = await newsAPI.getArticlesByCategory(category, {
        limit: AppState.articlesLoaded,
        status: 'published'
      });

      if (response.success && response.data.length > 0) {
        console.log('✅ Found', response.data.length, 'articles in category:', category);
        const articles = response.data.map(article => newsAPI.transformArticle(article));
        container.innerHTML = articles.map(article => this.createNewsCard(article, true)).join('');
      } else {
        console.log('⚠️ No articles found in category:', category);
        this.showNoContentMessage(container, 'category', category);
      }
    } catch (error) {
      console.error('❌ Error filtering articles by category:', error);
      this.showNoContentMessage(container, 'category', category);
    }
  },

  showNoContentMessage(container, type, category = '') {
    const messages = {
      trending: {
        icon: '📈',
        title: 'No Trending Articles',
        message: 'Please add trending articles from the admin panel'
      },
      latest: {
        icon: '📰',
        title: 'No Latest Articles',
        message: 'Please add articles from the admin panel'
      },
      category: {
        icon: '📂',
        title: `No Articles in ${category}`,
        message: `Please add articles in the "${category}" category from the admin panel`
      }
    };

    const config = messages[type] || messages.latest;

    container.innerHTML = `
      <div class="no-content-message">
        <div class="no-content-icon">${config.icon}</div>
        <h3>${config.title}</h3>
        <p>${config.message}</p>
        <a href="/admin" class="btn btn-primary">Go to Admin Panel</a>
      </div>
    `;
  }
};

// Search functionality
const SearchManager = {
  init() {
    this.bindEvents();
    this.testSearch();
    // Mobile search in menu disabled - using only header search
    // setTimeout(() => {
    //   this.setupMobileSearchInMenu();
    // }, 500);
  },

  testSearch() {
    // Test search functionality on page load
    setTimeout(() => {
      console.log('🧪 Testing search functionality...');
      console.log('🧪 DataManager available:', !!window.DataManager);
      console.log('🧪 NewsGrid available:', !!window.NewsGrid);

      if (window.DataManager && typeof DataManager.searchArticles === 'function') {
        const testResults = DataManager.searchArticles('nepal');
        console.log('🧪 Test search for "nepal":', testResults.length, 'results');

        // Add a global test function for manual testing
        window.testSearch = (query) => {
          console.log('🧪 Manual test search for:', query);
          SearchManager.performSearch(query);
        };

        console.log('🧪 You can test search manually by typing: testSearch("nepal") in console');
      }
    }, 1000);
  },

  bindEvents() {
    // Bind events for both desktop and mobile search
    this.bindDesktopSearch();
    this.bindMobileSearch();
  },

  bindDesktopSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');

    console.log('🔍 Desktop search elements found:', {
      searchInput: !!searchInput,
      searchBtn: !!searchBtn
    });

    if (searchInput && searchBtn) {
      // Create search suggestions dropdown
      this.createSearchDropdown();

      searchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('🔍 Desktop search button clicked');
        this.performSearch(searchInput.value);
      });

      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          console.log('🔍 Desktop Enter key pressed');
          this.performSearch(searchInput.value);
        }
      });



      // Real-time search suggestions
      let searchTimeout;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        console.log('🔍 Search input changed:', query);

        if (query.length >= 2) {
          console.log('🔍 Query length >= 2, showing suggestions');
          searchTimeout = setTimeout(() => {
            this.showSearchSuggestions(query);
          }, 300);
        } else {
          console.log('🔍 Query too short, hiding suggestions');
          this.hideSearchSuggestions();
          if (query.length === 0) {
            this.clearSearch();
          }
        }
      });

      // Hide suggestions when clicking outside
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
          this.hideSearchSuggestions();
        }
      });

      // Create suggestions container
      this.createSearchDropdown();
    } else {
      console.error('❌ Desktop search elements not found!');
    }
  },

  bindMobileSearch() {
    // Mobile search in menu disabled - using only header search
    // setTimeout(() => {
    //   this.setupMobileSearchInMenu();
    // }, 100);
  },

  setupMobileSearchInMenu() {
    const navMenu = document.getElementById('navMenu');
    if (!navMenu) return;

    // Check if mobile search already exists
    let mobileSearchContainer = navMenu.querySelector('.mobile-search-container');

    if (!mobileSearchContainer && window.innerWidth <= 768) {
      // Create mobile search container
      mobileSearchContainer = document.createElement('div');
      mobileSearchContainer.className = 'mobile-search-container';
      mobileSearchContainer.innerHTML = `
        <div class="mobile-search-box">
          <input type="text" id="mobileSearchInput" placeholder="Search news..." class="mobile-search-input">
          <button type="button" id="mobileSearchBtn" class="mobile-search-btn">
            <i class="fas fa-search"></i>
          </button>
        </div>
      `;

      // Insert at the beginning of the nav menu
      navMenu.insertBefore(mobileSearchContainer, navMenu.firstChild);

      // Bind mobile search events
      const mobileSearchInput = document.getElementById('mobileSearchInput');
      const mobileSearchBtn = document.getElementById('mobileSearchBtn');

      console.log('🔍 Mobile search elements created:', {
        mobileSearchInput: !!mobileSearchInput,
        mobileSearchBtn: !!mobileSearchBtn
      });

      if (mobileSearchInput && mobileSearchBtn) {
        mobileSearchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          console.log('🔍 Mobile search button clicked');
          const query = mobileSearchInput.value.trim();
          if (query) {
            this.performSearch(query);
            // Close mobile menu after search
            if (typeof MobileMenu !== 'undefined') {
              MobileMenu.closeMenu();
            }
          }
        });

        mobileSearchInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            console.log('🔍 Mobile Enter key pressed');
            const query = mobileSearchInput.value.trim();
            if (query) {
              this.performSearch(query);
              // Close mobile menu after search
              if (typeof MobileMenu !== 'undefined') {
                MobileMenu.closeMenu();
              }
            }
          }
        });

        // Add input event for real-time search suggestions
        mobileSearchInput.addEventListener('input', (e) => {
          const query = e.target.value.trim();
          if (query.length > 2) {
            this.showMobileSearchSuggestions(query);
          } else {
            this.hideMobileSearchSuggestions();
          }
        });
      }
    }
  },

  createSearchDropdown() {
    const searchContainer = document.querySelector('.search-container');
    if (!searchContainer || document.getElementById('searchDropdown')) return;

    const dropdown = document.createElement('div');
    dropdown.id = 'searchDropdown';
    dropdown.className = 'search-dropdown';
    dropdown.style.display = 'none';
    searchContainer.appendChild(dropdown);
  },

  showSearchSuggestions(query) {
    console.log('🔍 Showing search suggestions for:', query);
    const dropdown = document.getElementById('searchDropdown');
    if (!dropdown) {
      console.error('❌ Search dropdown not found');
      return;
    }

    // Get search results from API first, fallback to static data
    this.getSearchResults(query).then(limitedResults => {
      console.log('🔍 Found', limitedResults.length, 'search results');

      if (limitedResults.length === 0) {
        dropdown.style.display = 'none';
        return;
      }

      const currentLang = LanguageManager?.getCurrentLanguage() || 'en';

      dropdown.innerHTML = limitedResults.map(article => {
        if (article.slug) {
          // API data
          return `
            <div class="search-suggestion" data-article-slug="${article.slug}">
              <div class="suggestion-image">
                <img src="${article.featuredImage?.url || article.image}" alt="${article.title}" loading="lazy">
              </div>
              <div class="suggestion-content">
                <h4 class="suggestion-title">${article.title}</h4>
                <p class="suggestion-excerpt">${article.excerpt?.substring(0, 100) || ''}...</p>
                <span class="suggestion-category">${article.category}</span>
              </div>
            </div>
          `;
        } else {
          // Static data
          return `
            <div class="search-suggestion" data-article-id="${article.id}">
              <div class="suggestion-image">
                <img src="${article.image}" alt="${article.title[currentLang]}" loading="lazy">
              </div>
              <div class="suggestion-content">
                <h4 class="suggestion-title">${article.title[currentLang]}</h4>
                <p class="suggestion-excerpt">${article.excerpt[currentLang].substring(0, 100)}...</p>
                <span class="suggestion-category">${LanguageManager?.getTranslation(article.category) || article.category}</span>
              </div>
            </div>
          `;
        }
      }).join('');

      // Bind click events to suggestions
      dropdown.querySelectorAll('.search-suggestion').forEach(suggestion => {
        suggestion.addEventListener('click', () => {
          const articleSlug = suggestion.getAttribute('data-article-slug');
          const articleId = suggestion.getAttribute('data-article-id');
          const searchInput = document.getElementById('searchInput');

          // Clear search input and hide dropdown
          if (searchInput) {
            searchInput.value = '';
          }
          SearchManager.hideSearchSuggestions();

          // Navigate to article
          if (articleSlug) {
            window.location.href = `article.html?slug=${articleSlug}`;
          } else {
            window.location.href = `article.html?id=${articleId}`;
          }
        });
      });

      dropdown.style.display = 'block';
    }).catch(error => {
      console.error('Error showing search suggestions:', error);
      dropdown.style.display = 'none';
    });
  },

  async getSearchResults(query) {
    try {
      console.log('🔍 Searching admin panel articles for:', query);
      const response = await newsAPI.searchArticles(query);
      if (response.success && response.data.length > 0) {
        console.log('✅ Found', response.data.length, 'search results from admin panel');
        return response.data.slice(0, 5).map(article => newsAPI.transformArticle(article));
      } else {
        console.log('⚠️ No search results found in admin panel for:', query);
        return [];
      }
    } catch (error) {
      console.error('❌ Admin panel search failed:', error);
      return [];
    }
  },

  hideSearchSuggestions() {
    const dropdown = document.getElementById('searchDropdown');
    if (dropdown) {
      dropdown.style.display = 'none';
    }
  },

  showMobileSearchSuggestions(query) {
    if (!DataManager || typeof DataManager.searchArticles !== 'function') return;

    const results = DataManager.searchArticles(query);
    const limitedResults = results.slice(0, 5);

    if (limitedResults.length === 0) return;

    let mobileDropdown = document.getElementById('mobileSearchDropdown');
    if (!mobileDropdown) {
      mobileDropdown = document.createElement('div');
      mobileDropdown.id = 'mobileSearchDropdown';
      mobileDropdown.className = 'mobile-search-dropdown';

      const mobileSearchContainer = document.querySelector('.mobile-search-container');
      if (mobileSearchContainer) {
        mobileSearchContainer.appendChild(mobileDropdown);
      }
    }

    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';

    mobileDropdown.innerHTML = limitedResults.map(article => `
      <div class="mobile-search-suggestion" data-article-id="${article.id}">
        <div class="mobile-suggestion-content">
          <h4 class="mobile-suggestion-title">${article.title[currentLang]}</h4>
          <span class="mobile-suggestion-category">${LanguageManager?.getTranslation(article.category) || article.category}</span>
        </div>
      </div>
    `).join('');

    mobileDropdown.style.display = 'block';

    // Bind click events to mobile suggestions
    mobileDropdown.querySelectorAll('.mobile-search-suggestion').forEach(suggestion => {
      suggestion.addEventListener('click', () => {
        const articleId = suggestion.getAttribute('data-article-id');
        window.location.href = `article.html?id=${articleId}`;
      });
    });
  },

  hideMobileSearchSuggestions() {
    const mobileDropdown = document.getElementById('mobileSearchDropdown');
    if (mobileDropdown) {
      mobileDropdown.style.display = 'none';
    }
  },

  performSearch(query = null) {
    const searchInput = document.getElementById('searchInput');
    const mobileSearchInput = document.getElementById('mobileSearchInput');

    let searchQuery = query;
    if (!searchQuery) {
      searchQuery = searchInput?.value.trim() || mobileSearchInput?.value.trim() || '';
    }

    console.log('🔍 performSearch called with query:', query);
    console.log('🔍 searchInput value:', searchInput?.value);
    console.log('🔍 mobileSearchInput value:', mobileSearchInput?.value);
    console.log('🔍 final searchQuery:', searchQuery);

    if (!searchQuery) {
      console.log('❌ No search query provided');
      return;
    }

    // Hide search suggestions
    this.hideSearchSuggestions();
    this.hideMobileSearchSuggestions();

    console.log('🔍 Performing search for:', searchQuery);

    AppState.searchQuery = searchQuery;

    // Perform search using API first, fallback to static data
    this.performDynamicSearch(searchQuery);
  },

  async performDynamicSearch(searchQuery) {
    const container = document.getElementById('latestNewsGrid');
    if (!container) {
      console.error('❌ Search results container not found');
      return;
    }

    // Show loading state
    container.innerHTML = `
      <div class="search-loading">
        <i class="fas fa-spinner fa-spin"></i>
        <p>Searching...</p>
      </div>
    `;

    try {
      console.log('🔍 Searching admin panel for:', searchQuery, 'in category:', AppState.currentCategory);
      const response = await newsAPI.searchArticles(searchQuery, AppState.currentCategory);
      let results = [];

      if (response.success && response.data.length > 0) {
        results = response.data.map(article => newsAPI.transformArticle(article));
        console.log('✅ Found', results.length, 'search results from admin panel');
      } else {
        console.log('⚠️ No search results found in admin panel');
        results = [];
      }

      this.displaySearchResults(results, searchQuery, container);
    } catch (error) {
      console.error('❌ Admin panel search error:', error);
      container.innerHTML = `
        <div class="search-error">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Search Error</h3>
          <p>Unable to search admin panel articles. Please try again later.</p>
          <a href="/admin" class="btn btn-primary">Go to Admin Panel</a>
        </div>
      `;
    }
  },

  displaySearchResults(results, searchQuery, container) {
    console.log('📊 Displaying', results.length, 'search results');

    if (results.length === 0) {
      container.innerHTML = `
        <div class="search-results-header">
          <div class="search-results-count">
            No results found for "<span class="search-results-query">${searchQuery}</span>"
          </div>
        </div>
        <div class="no-results">
          <i class="fas fa-search"></i>
          <h3>No articles found</h3>
          <p>Try searching with different keywords or check your spelling.</p>
          <p>You can search by title, content, or tags.</p>
        </div>
      `;
    } else {
      const resultsHeader = `
        <div class="search-results-header">
          <div class="search-results-count">
            Found ${results.length} article${results.length !== 1 ? 's' : ''} for "<span class="search-results-query">${searchQuery}</span>"
          </div>
        </div>
      `;

      // Create cards HTML - handle both API and static data
      const cardsHTML = results.map(article => {
        const isFromAPI = !!article.slug;
        return NewsGrid.createNewsCard(article, isFromAPI);
      }).join('');

      container.innerHTML = resultsHeader + cardsHTML;
      console.log('✅ Search results displayed successfully');
    }

    // Update URL with search query
    try {
      const url = new URL(window.location);
      url.searchParams.set('search', searchQuery);
      window.history.pushState({}, '', url);
    } catch (error) {
      console.error('❌ Error updating URL:', error);
    }
  },



  clearSearch() {
    console.log('🧹 Clearing search');
    AppState.searchQuery = '';

    // Clear search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.value = '';
    }

    // Remove search parameter from URL
    const url = new URL(window.location);
    url.searchParams.delete('search');
    window.history.pushState({}, '', url);

    // Restore original articles
    NewsGrid.filterArticles(AppState.currentCategory);
  }
};

// Load more functionality
const LoadMore = {
  init() {
    this.bindEvents();
  },

  bindEvents() {
    const loadMoreBtn = document.getElementById('loadMoreBtn');

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => this.loadMoreArticles());
    }
  },

  loadMoreArticles() {
    if (AppState.isLoading) return;

    AppState.isLoading = true;
    AppState.articlesLoaded += 6;

    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
      loadMoreBtn.textContent = LanguageManager.getTranslation('loading');
      loadMoreBtn.disabled = true;
    }

    // Simulate loading delay
    setTimeout(() => {
      if (AppState.searchQuery) {
        SearchManager.performSearch();
      } else {
        NewsGrid.filterArticles(AppState.currentCategory);
      }

      if (loadMoreBtn) {
        loadMoreBtn.textContent = LanguageManager.getTranslation('load_more');
        loadMoreBtn.disabled = false;
      }

      AppState.isLoading = false;
    }, 1000);
  }
};

// User menu functionality
const UserMenu = {
  init() {
    this.updateUserInterface();
    this.bindEvents();
  },

  updateUserInterface() {
    // Load user from localStorage directly
    const userData = localStorage.getItem('newsportal-user');
    const user = userData ? JSON.parse(userData) : null;

    const userInfo = document.getElementById('userInfo');
    const authLinks = document.getElementById('authLinks');
    const userActions = document.getElementById('userActions');

    if (user) {
      // User is signed in
      if (userInfo) {
        userInfo.style.display = 'block';
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        const userAvatar = document.getElementById('userAvatar');

        if (userName) userName.textContent = user.name;
        if (userEmail) userEmail.textContent = user.email;
        if (userAvatar && user.avatar) userAvatar.src = user.avatar;
      }

      if (authLinks) authLinks.style.display = 'none';
      if (userActions) userActions.style.display = 'block';
    } else {
      // User is not signed in
      if (userInfo) userInfo.style.display = 'none';
      if (authLinks) authLinks.style.display = 'block';
      if (userActions) userActions.style.display = 'none';
    }
  },

  bindEvents() {
    const userBtn = document.getElementById('userBtn');
    const userDropdown = document.getElementById('userDropdown');

    if (userBtn && userDropdown) {
      userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('active');
      });

      document.addEventListener('click', () => {
        userDropdown.classList.remove('active');
      });
    }

    // Sign out functionality
    const signOutBtn = document.getElementById('signOutBtn');
    if (signOutBtn) {
      signOutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        // Clear user data
        localStorage.removeItem('newsportal-user');
        localStorage.removeItem('newsportal-remember');

        // Show confirmation
        const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
        const message = currentLang === 'ne'
          ? 'सफलतापूर्वक लगआउट भयो!'
          : 'Successfully logged out!';

        alert(message);

        // Reload page to update UI
        window.location.reload();
      });
    }
  }
};

// Newsletter subscription
const Newsletter = {
  init() {
    this.bindEvents();
    this.loadSubscribers();
  },

  bindEvents() {
    const newsletterForm = document.querySelector('.newsletter-form');

    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubscription(e.target);
      });
    }
  },

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  getSubscribers() {
    const subscribers = localStorage.getItem('newsletter-subscribers');
    return subscribers ? JSON.parse(subscribers) : [];
  },

  saveSubscribers(subscribers) {
    localStorage.setItem('newsletter-subscribers', JSON.stringify(subscribers));
  },

  loadSubscribers() {
    // Initialize subscribers array if it doesn't exist
    const subscribers = this.getSubscribers();
    console.log(`📧 Newsletter has ${subscribers.length} subscribers`);
  },

  isAlreadySubscribed(email) {
    const subscribers = this.getSubscribers();
    return subscribers.some(subscriber => subscriber.email.toLowerCase() === email.toLowerCase());
  },

  showMessage(message, type = 'success') {
    // Create or update message element
    let messageEl = document.querySelector('.newsletter-message');
    if (!messageEl) {
      messageEl = document.createElement('div');
      messageEl.className = 'newsletter-message';
      const form = document.querySelector('.newsletter-form');
      form.parentNode.insertBefore(messageEl, form.nextSibling);
    }

    messageEl.className = `newsletter-message ${type}`;
    messageEl.textContent = message;
    messageEl.style.display = 'block';

    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (messageEl) {
        messageEl.style.display = 'none';
      }
    }, 5000);
  },

  handleSubscription(form) {
    const emailInput = form.querySelector('input[type="email"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const email = emailInput.value.trim();

    // Clear any existing messages
    const existingMessage = document.querySelector('.newsletter-message');
    if (existingMessage) {
      existingMessage.style.display = 'none';
    }

    // Validate email
    if (!email) {
      const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
      const message = currentLang === 'ne'
        ? 'कृपया आफ्नो इमेल ठेगाना प्रविष्ट गर्नुहोस्।'
        : 'Please enter your email address.';
      this.showMessage(message, 'error');
      return;
    }

    if (!this.validateEmail(email)) {
      const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
      const message = currentLang === 'ne'
        ? 'कृपया मान्य इमेल ठेगाना प्रविष्ट गर्नुहोस्।'
        : 'Please enter a valid email address.';
      this.showMessage(message, 'error');
      return;
    }

    // Check if already subscribed
    if (this.isAlreadySubscribed(email)) {
      const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
      const message = currentLang === 'ne'
        ? 'यो इमेल ठेगाना पहिले नै सब्स्क्राइब गरिएको छ।'
        : 'This email address is already subscribed.';
      this.showMessage(message, 'warning');
      return;
    }

    // Show loading state
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Subscribing...';
    submitBtn.disabled = true;

    // Simulate API call delay
    setTimeout(() => {
      try {
        // Add to subscribers list
        const subscribers = this.getSubscribers();
        const newSubscriber = {
          email: email,
          subscribedAt: new Date().toISOString(),
          language: LanguageManager?.getCurrentLanguage() || 'en',
          status: 'active'
        };

        subscribers.push(newSubscriber);
        this.saveSubscribers(subscribers);

        // Show success message
        const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
        const message = currentLang === 'ne'
          ? `धन्यवाद! ${email} सफलतापूर्वक सब्स्क्राइब भयो।`
          : `Thank you! ${email} has been successfully subscribed.`;

        this.showMessage(message, 'success');

        // Reset form
        form.reset();

        console.log(`📧 New subscriber added: ${email}`);
        console.log(`📧 Total subscribers: ${subscribers.length}`);

      } catch (error) {
        console.error('Newsletter subscription error:', error);
        const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
        const message = currentLang === 'ne'
          ? 'सब्स्क्रिप्शनमा त्रुटि भयो। कृपया फेरि प्रयास गर्नुहोस्।'
          : 'Subscription failed. Please try again.';
        this.showMessage(message, 'error');
      } finally {
        // Restore button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }
    }, 1000);
  },

  // Admin function to get subscriber statistics
  getSubscriberStats() {
    const subscribers = this.getSubscribers();
    const stats = {
      total: subscribers.length,
      byLanguage: {},
      recent: subscribers.filter(s => {
        const subDate = new Date(s.subscribedAt);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return subDate > weekAgo;
      }).length
    };

    subscribers.forEach(subscriber => {
      const lang = subscriber.language || 'en';
      stats.byLanguage[lang] = (stats.byLanguage[lang] || 0) + 1;
    });

    return stats;
  }
};

// Scroll to top functionality and sticky navbar
const ScrollToTop = {
  init() {
    this.createButton();
    this.bindEvents();
  },

  createButton() {
    const button = document.createElement('button');
    button.className = 'scroll-to-top';
    button.innerHTML = '<i class="fas fa-arrow-up"></i>';
    button.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(button);
    this.button = button;
  },

  bindEvents() {
    let lastScrollTop = 0;

    // Show/hide button and handle sticky navbar
    window.addEventListener('scroll', () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const header = document.querySelector('.header');
      const quickCategories = document.getElementById('quickCategories');

      // Scroll to top button
      if (scrollTop > 300) {
        this.button.classList.add('visible');
      } else {
        this.button.classList.remove('visible');
      }

      // Sticky navbar effects
      if (header) {
        if (scrollTop > 100) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }

      // Hide/show quick categories on scroll
      if (quickCategories) {
        if (scrollTop > lastScrollTop && scrollTop > 200) {
          // Scrolling down
          quickCategories.classList.add('hidden');
        } else {
          // Scrolling up
          quickCategories.classList.remove('hidden');
        }
      }

      lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    });

    // Scroll to top when clicked
    this.button.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
};

// Quick Categories functionality
const QuickCategories = {
  init() {
    this.bindEvents();
  },

  bindEvents() {
    const categoryBtns = document.querySelectorAll('.quick-category-btn');

    categoryBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons
        categoryBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');

        // Get category and filter articles
        const category = btn.getAttribute('data-category');
        this.filterByCategory(category);
      });
    });
  },

  filterByCategory(category) {
    // Update app state
    AppState.currentCategory = category;

    // Filter articles
    if (typeof NewsGrid !== 'undefined') {
      NewsGrid.filterArticles(category);
    }

    // Smooth scroll to articles section
    const articlesSection = document.getElementById('latestNewsGrid');
    if (articlesSection) {
      articlesSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }
};

// Enhanced search with URL parameters
const URLManager = {
  init() {
    this.handleURLParameters();
  },

  handleURLParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');

    if (searchQuery) {
      const searchInput = document.getElementById('searchInput');
      if (searchInput) {
        searchInput.value = searchQuery;
        SearchManager.performSearch(searchQuery);
      }
    }
  }
};

// Performance optimization
const PerformanceOptimizer = {
  init() {
    this.lazyLoadImages();
    this.optimizeAnimations();
  },

  lazyLoadImages() {
    // Intersection Observer for lazy loading
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src || img.src;
            img.classList.remove('lazy');
            observer.unobserve(img);
          }
        });
      });

      // Observe all images with loading="lazy"
      document.querySelectorAll('img[loading="lazy"]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  },

  optimizeAnimations() {
    // Reduce animations for users who prefer reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.style.setProperty('--transition-fast', '0ms');
      document.documentElement.style.setProperty('--transition-normal', '0ms');
      document.documentElement.style.setProperty('--transition-slow', '0ms');
    }
  }
};

// Initialize application - FULLY ADMIN PANEL CONTROLLED
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 NewsPortal starting - EVERYTHING CONTROLLED BY ADMIN PANEL...');
  console.log('📋 Admin Panel URL: http://localhost:3000/admin');
  console.log('⚠️  NO STATIC DATA - All content must be added through admin panel');

  // Show loading indicator
  const loadingIndicator = document.createElement('div');
  loadingIndicator.id = 'loading-indicator';
  loadingIndicator.innerHTML = `
    <div style="position: fixed; top: 0; left: 0; width: 100%; height: 4px; background: linear-gradient(90deg, #007bff, #28a745); z-index: 9999; animation: loading 2s infinite;"></div>
    <style>
      @keyframes loading {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
    </style>
  `;
  document.body.appendChild(loadingIndicator);

  try {
    // Initialize core systems first
    ThemeManager.init();
    MobileMenu.init();
    MobileUtils.optimizeForMobile();
    MobileUtils.addTouchFeedback();

    // Initialize dynamic content components - ALL FROM ADMIN PANEL
    // Load sequentially to prevent race conditions and connection issues
    console.log('🚀 Initializing admin panel controlled components...');

    try {
      console.log('📂 Loading categories...');
      await CategoryManager.init();

      console.log('📰 Loading breaking news...');
      await BreakingNewsTicker.init();

      console.log('⭐ Loading featured article...');
      await FeaturedArticle.init();

      console.log('📊 Loading news grid...');
      await NewsGrid.init();

      console.log('✅ All admin panel controlled components initialized');
    } catch (error) {
      console.error('❌ Error during component initialization:', error);
      // Continue with other components even if some fail
    }

    // Initialize other components
    SearchManager.init();
    LoadMore.init();
    UserMenu.init();
    Newsletter.init();
    ScrollToTop.init();
    URLManager.init();
    PerformanceOptimizer.init();
    BookmarkManager.init();
    QuickCategories.init();
    GlobalVoiceManager.init();

    // Initialize widgets if available
    if (typeof WidgetManager !== 'undefined') {
      WidgetManager.init();
    }



    console.log('✅ NewsPortal initialized - ALL CONTENT FROM ADMIN PANEL!');
    console.log('🎯 To add content: Go to http://localhost:3000/admin');
  } catch (error) {
    console.error('❌ Error initializing admin panel content:', error);

    // Use the new global error notification instead of the modal
    if (window.showGlobalError) {
      if (error.message && error.message.includes('fetch')) {
        window.showGlobalError('Unable to connect to backend server. Please ensure the server is running at http://localhost:3000');
      } else {
        window.showGlobalError('Failed to load content from admin panel. Please check the server connection.');
      }
    } else {
      showAdminPanelError();
    }
  } finally {
    // Remove loading indicator
    setTimeout(() => {
      const indicator = document.getElementById('loading-indicator');
      if (indicator) {
        indicator.remove();
      }
    }, 500);
  }

  // Add global functions for testing
  window.getNewsletterStats = () => Newsletter.getSubscriberStats();
  window.getNewsletterSubscribers = () => Newsletter.getSubscribers();

  // Listen for language changes
  document.addEventListener('languageChanged', () => {
    // Reload content when language changes
    BreakingNewsTicker.loadBreakingNews();
    FeaturedArticle.loadFeaturedArticle();
    NewsGrid.loadTrendingNews();
    NewsGrid.loadLatestNews();
  });
});

// Bookmark functionality
const BookmarkManager = {
  init() {
    this.bindEvents();
  },

  getBookmarks() {
    const bookmarks = localStorage.getItem('newsportal-bookmarks');
    return bookmarks ? JSON.parse(bookmarks) : [];
  },

  saveBookmarks(bookmarks) {
    localStorage.setItem('newsportal-bookmarks', JSON.stringify(bookmarks));
  },

  isBookmarked(articleId) {
    const bookmarks = this.getBookmarks();
    return bookmarks.some(bookmark => bookmark.id === articleId);
  },

  addBookmark(article) {
    const bookmarks = this.getBookmarks();

    // Handle both static and API article structures
    const bookmark = {
      id: article.id,
      slug: article.slug || article.id,
      title: article.title || (typeof article.title === 'object' ? article.title.en : article.title),
      excerpt: article.excerpt || (typeof article.excerpt === 'object' ? article.excerpt.en : article.excerpt),
      image: article.image || article.featuredImage || '',
      category: article.category || 'News',
      publishDate: article.publishDate || article.published_at || new Date().toISOString(),
      author: article.author || { name: 'NewsPortal' },
      bookmarkedAt: new Date().toISOString()
    };

    bookmarks.unshift(bookmark);
    this.saveBookmarks(bookmarks);
    this.updateBookmarkButtons();

    // Dispatch event for saved articles page
    document.dispatchEvent(new CustomEvent('bookmarkChanged'));
  },

  removeBookmark(articleId) {
    const bookmarks = this.getBookmarks();
    const filteredBookmarks = bookmarks.filter(bookmark => bookmark.id !== articleId);
    this.saveBookmarks(filteredBookmarks);
    this.updateBookmarkButtons();

    // Dispatch event for saved articles page
    document.dispatchEvent(new CustomEvent('bookmarkChanged'));
  },

  toggleBookmark(article) {
    if (this.isBookmarked(article.id)) {
      this.removeBookmark(article.id);
      return false;
    } else {
      this.addBookmark(article);
      return true;
    }
  },

  updateBookmarkButtons() {
    const bookmarkBtns = document.querySelectorAll('.bookmark-btn');
    bookmarkBtns.forEach(btn => {
      const articleId = btn.getAttribute('data-article-id');
      const isBookmarked = this.isBookmarked(articleId);

      btn.classList.toggle('bookmarked', isBookmarked);
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = isBookmarked ? 'fas fa-bookmark' : 'far fa-bookmark';
      }
    });
  },

  bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.bookmark-btn')) {
        e.preventDefault();
        const btn = e.target.closest('.bookmark-btn');
        const articleId = btn.getAttribute('data-article-id');

        // Check if user is logged in
        const userData = localStorage.getItem('newsportal-user');
        if (!userData) {
          const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
          const message = currentLang === 'ne'
            ? 'बुकमार्क गर्न कृपया लगइन गर्नुहोस्।'
            : 'Please login to bookmark articles.';
          alert(message);
          return;
        }

        // Find article data from multiple sources
        let article = null;

        // First try to get from static data
        article = DataManager.getArticleById(articleId);

        // If not found in static data, try to get from API articles cache
        if (!article) {
          article = this.getArticleFromCache(articleId);
        }

        // If still not found, try to extract from the current page
        if (!article) {
          article = this.extractArticleFromPage(articleId);
        }

        if (article) {
          const isBookmarked = this.toggleBookmark(article);

          const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
          const message = isBookmarked
            ? (currentLang === 'ne' ? 'लेख बुकमार्क गरियो!' : 'Article bookmarked!')
            : (currentLang === 'ne' ? 'बुकमार्कबाट हटाइयो!' : 'Removed from bookmarks!');

          // Show notification
          this.showNotification(message, isBookmarked ? 'success' : 'info');
        } else {
          console.error('❌ Article not found for bookmarking:', articleId);
          const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
          const errorMessage = currentLang === 'ne'
            ? 'लेख फेला परेन। कृपया पुनः प्रयास गर्नुहोस्।'
            : 'Article not found. Please try again.';
          this.showNotification(errorMessage, 'error');
        }
      }
    });
  },

  // Get article from API articles cache
  getArticleFromCache(articleId) {
    // Check if we have cached API articles
    const cachedArticles = window.apiArticlesCache || [];
    return cachedArticles.find(article => article.id === articleId || `api-${article.slug}` === articleId);
  },

  // Extract article data from the current page elements
  extractArticleFromPage(articleId) {
    const articleCard = document.querySelector(`[data-article-id="${articleId}"]`);
    if (!articleCard) return null;

    try {
      const titleElement = articleCard.querySelector('.news-card-title a, .news-card-title');
      const excerptElement = articleCard.querySelector('.news-card-excerpt, .news-card-content p');
      const imageElement = articleCard.querySelector('.news-card-image img');
      const categoryElement = articleCard.querySelector('.news-card-category');
      const linkElement = articleCard.querySelector('.news-card-title a');

      if (!titleElement) return null;

      // Extract slug from link if available
      let slug = articleId;
      if (linkElement && linkElement.href) {
        const urlParams = new URLSearchParams(linkElement.href.split('?')[1]);
        slug = urlParams.get('slug') || urlParams.get('id') || articleId;
      }

      return {
        id: articleId,
        slug: slug,
        title: titleElement.textContent.trim(),
        excerpt: excerptElement ? excerptElement.textContent.trim() : '',
        image: imageElement ? imageElement.src : '',
        category: categoryElement ? categoryElement.textContent.trim() : 'News',
        publishDate: new Date().toISOString(),
        author: { name: 'NewsPortal' }
      };
    } catch (error) {
      console.error('Error extracting article from page:', error);
      return null;
    }
  },

  showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.bookmark-notification');
    if (existingNotification) {
      existingNotification.remove();
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `bookmark-notification notification-${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-${type === 'success' ? 'check-circle' : (type === 'error' ? 'exclamation-circle' : 'info-circle')}"></i>
        <span>${message}</span>
      </div>
    `;

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 3000);
  }
};

// Global Voice Manager for news cards
const GlobalVoiceManager = {
  currentUtterance: null,
  currentButton: null,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.voice-play-btn')) {
        e.preventDefault();
        const btn = e.target.closest('.voice-play-btn');
        const articleId = btn.getAttribute('data-article-id');
        this.togglePlayback(btn, articleId);
      }
    });
  },

  togglePlayback(button, articleId) {
    // Check if speech synthesis is supported
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis not supported in this browser');
      return;
    }

    // If currently playing, stop
    if (this.currentUtterance && speechSynthesis.speaking) {
      this.stopPlayback();
      return;
    }

    // Get article data
    const article = DataManager.getArticleById(articleId);
    if (!article) {
      alert('Article not found');
      return;
    }

    this.playArticle(button, article);
  },

  playArticle(button, article) {
    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';

    // For regular cards, speak title + excerpt
    const textToSpeak = `${article.title[currentLang]}. ${article.excerpt[currentLang]}`;

    // Create speech synthesis utterance
    this.currentUtterance = new SpeechSynthesisUtterance(textToSpeak);
    this.currentButton = button;

    // Set voice properties
    this.currentUtterance.rate = 0.9;
    this.currentUtterance.pitch = 1;
    this.currentUtterance.volume = 1;

    // Set language
    this.currentUtterance.lang = currentLang === 'ne' ? 'ne-NP' : 'en-US';

    // Event handlers
    this.currentUtterance.onstart = () => {
      this.updateButtonState(button, 'playing');
    };

    this.currentUtterance.onend = () => {
      this.updateButtonState(button, 'stopped');
      this.currentUtterance = null;
      this.currentButton = null;
    };

    this.currentUtterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      this.updateButtonState(button, 'stopped');
      this.currentUtterance = null;
      this.currentButton = null;

      // Show user-friendly error message
      const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
      const errorMessage = currentLang === 'ne'
        ? 'आवाज प्लेब्याक समर्थित छैन वा त्रुटि भयो।'
        : 'Voice playback not supported or error occurred.';
      alert(errorMessage);
    };

    // Start speaking
    speechSynthesis.speak(this.currentUtterance);
  },

  stopPlayback() {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }

    if (this.currentButton) {
      this.updateButtonState(this.currentButton, 'stopped');
    }

    this.currentUtterance = null;
    this.currentButton = null;
  },

  updateButtonState(button, state) {
    const icon = button.querySelector('i');

    switch (state) {
      case 'playing':
        icon.className = 'fas fa-stop';
        button.classList.add('playing');
        button.title = LanguageManager?.getTranslation('stop_audio') || 'Stop Audio';
        break;
      case 'stopped':
      default:
        icon.className = 'fas fa-play';
        button.classList.remove('playing');
        button.title = LanguageManager?.getTranslation('play_audio') || 'Play Audio';
        break;
    }
  }
};

// Mobile utilities
const MobileUtils = {
  isMobile() {
    return window.innerWidth <= 768;
  },

  isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  },

  addTouchFeedback() {
    if (this.isTouchDevice()) {
      // Add touch feedback to interactive elements
      const interactiveElements = document.querySelectorAll('button, .btn, .nav-link, .news-card, .filter-tab');

      interactiveElements.forEach(element => {
        element.addEventListener('touchstart', () => {
          element.style.transform = 'scale(0.98)';
          element.style.transition = 'transform 0.1s ease';
        });

        element.addEventListener('touchend', () => {
          setTimeout(() => {
            element.style.transform = '';
          }, 100);
        });
      });
    }
  },

  optimizeForMobile() {
    if (this.isMobile()) {
      // Add mobile-specific optimizations
      document.body.classList.add('mobile-device');

      // Optimize scroll performance
      document.addEventListener('touchstart', () => {}, { passive: true });
      document.addEventListener('touchmove', () => {}, { passive: true });

      // Add pull-to-refresh hint
      this.addPullToRefreshHint();
    }
  },

  addPullToRefreshHint() {
    let startY = 0;
    let currentY = 0;
    let pullDistance = 0;

    document.addEventListener('touchstart', (e) => {
      startY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (window.scrollY === 0) {
        currentY = e.touches[0].clientY;
        pullDistance = currentY - startY;

        if (pullDistance > 100) {
          // Show pull to refresh indicator
          document.body.style.paddingTop = Math.min(pullDistance / 3, 50) + 'px';
        }
      }
    }, { passive: true });

    document.addEventListener('touchend', () => {
      if (pullDistance > 150) {
        // Trigger refresh
        window.location.reload();
      } else {
        // Reset padding
        document.body.style.paddingTop = '';
      }
      pullDistance = 0;
    }, { passive: true });
  }
};

// Export for global use
window.AppState = AppState;
window.ThemeManager = ThemeManager;
window.BookmarkManager = BookmarkManager;
window.GlobalVoiceManager = GlobalVoiceManager;
window.MobileUtils = MobileUtils;

// Test function for debugging
window.testFeaturedAPI = async function() {
  console.log('🧪 Testing Featured API...');
  try {
    const response = await fetch('http://localhost:3000/api/articles?featured=true&status=published');
    const data = await response.json();
    console.log('📡 Direct API Test Result:', data);

    if (data.success && data.data.length > 0) {
      console.log('✅ API working! Found', data.data.length, 'featured articles');
      console.log('🎯 First article:', data.data[0]);

      // Try to manually load the featured article
      FeaturedArticle.loadFeaturedArticle();
    } else {
      console.log('⚠️ No featured articles found');
    }
  } catch (error) {
    console.error('❌ API Test Failed:', error);
  }
};

// Test trending articles specifically
window.testTrendingAPI = async function() {
  console.log('🧪 Testing Trending Articles API...');
  try {
    const response = await fetch('http://localhost:3000/api/articles?trending=true&status=published');
    const data = await response.json();
    console.log('📡 Trending API Test Result:', data);

    if (data.success && data.data.length > 0) {
      console.log('✅ Found', data.data.length, 'trending articles');
      data.data.forEach((article, index) => {
        console.log(`${index + 1}. "${article.title}" (slug: ${article.slug})`);
        console.log(`   📄 URL: http://localhost:3000/article.html?slug=${article.slug}`);
      });

      // Test transformation
      const transformed = newsAPI.transformArticle(data.data[0]);
      console.log('🎯 Transformed first trending article:', transformed);

      // Try to manually reload trending
      NewsGrid.loadTrendingNews();
    } else {
      console.log('⚠️ No trending articles found - you need to mark articles as trending in admin panel');
    }
  } catch (error) {
    console.error('❌ Trending API Test Failed:', error);
  }
};

// Test categories and articles in each category
window.testCategoriesAndArticles = async function() {
  console.log('🧪 Testing Categories and Articles Distribution...');

  if (window.newsAPI && window.newsAPI.testCategoriesAndArticles) {
    const result = await window.newsAPI.testCategoriesAndArticles();

    if (result.success) {
      console.log('✅ Category test completed successfully!');
      console.log(`📊 Found ${result.categories} categories with ${result.totalArticles} total articles`);

      // Show recommendations
      if (result.totalArticles === 0) {
        console.log('\n💡 RECOMMENDATIONS:');
        console.log('1. Go to admin panel: http://localhost:3000/admin');
        console.log('2. Create some articles');
        console.log('3. Assign them to different categories');
        console.log('4. Set status to "published"');
        console.log('5. Refresh this page');
      }
    } else {
      console.log('❌ Category test failed:', result.message || result.error);
    }

    return result;
  } else {
    console.error('❌ newsAPI.testCategoriesAndArticles not available');
  }
};

// Comprehensive test for all admin panel articles
window.testAllArticles = async function() {
  console.log('🧪 Testing ALL Articles from Admin Panel...');
  try {
    // Get all published articles
    const response = await fetch('http://localhost:3000/api/articles?status=published&limit=100');
    const data = await response.json();

    if (data.success && data.data.length > 0) {
      console.log('✅ Found', data.data.length, 'published articles from admin panel:');

      for (const article of data.data) {
        console.log(`📰 Testing: "${article.title}" (slug: ${article.slug})`);

        // Test individual article API
        try {
          const articleResponse = await fetch(`http://localhost:3000/api/articles/${article.slug}`);
          const articleData = await articleResponse.json();

          if (articleData.success) {
            console.log(`  ✅ Article "${article.title}" loads correctly`);
            console.log(`  🔗 URL: http://localhost:3000/article.html?slug=${article.slug}`);
          } else {
            console.log(`  ❌ Article "${article.title}" failed to load:`, articleData);
          }
        } catch (error) {
          console.log(`  ❌ Error testing article "${article.title}":`, error);
        }
      }

      console.log('🎯 Test complete! All articles above should work when clicked.');
      return data.data;
    } else {
      console.log('⚠️ No articles found in admin panel');
      return [];
    }
  } catch (error) {
    console.error('❌ Failed to test articles:', error);
    return [];
  }
};

// Quick test for a specific article by slug
window.testArticleBySlug = async function(slug) {
  console.log('🧪 Testing specific article:', slug);
  try {
    const response = await fetch(`http://localhost:3000/api/articles/${slug}`);
    const data = await response.json();

    if (data.success && data.data) {
      console.log('✅ Article found:', data.data.title);
      console.log('🔗 URL:', `http://localhost:3000/article.html?slug=${slug}`);
      console.log('📊 Article data:', data.data);

      // Open the article in a new tab
      window.open(`http://localhost:3000/article.html?slug=${slug}`, '_blank');
      return data.data;
    } else {
      console.log('❌ Article not found:', data);
      return null;
    }
  } catch (error) {
    console.error('❌ Error testing article:', error);
    return null;
  }
};

// Fix trending articles issue
window.fixTrendingArticles = async function() {
  console.log('🔧 Diagnosing trending articles issue...');

  // First, check what articles exist
  try {
    const allResponse = await fetch('http://localhost:3000/api/articles?status=published&limit=10');
    const allData = await allResponse.json();

    if (allData.success && allData.data.length > 0) {
      console.log('📰 Found', allData.data.length, 'published articles:');
      allData.data.forEach((article, index) => {
        console.log(`${index + 1}. "${article.title}" (slug: ${article.slug}) - Trending: ${article.isTrending || false}`);
      });

      // Check if any are marked as trending
      const trendingCount = allData.data.filter(a => a.isTrending).length;
      console.log(`📈 ${trendingCount} articles marked as trending`);

      if (trendingCount === 0) {
        console.log('⚠️ No articles marked as trending! You need to:');
        console.log('1. Go to admin panel: http://localhost:3000/admin');
        console.log('2. Edit an article');
        console.log('3. Check the "Trending" checkbox');
        console.log('4. Save the article');
      } else {
        // Test trending API
        const trendingResponse = await fetch('http://localhost:3000/api/articles?trending=true&status=published');
        const trendingData = await trendingResponse.json();
        console.log('📈 Trending API result:', trendingData);

        if (trendingData.success && trendingData.data.length > 0) {
          console.log('✅ Trending API working! Testing first article...');
          const firstTrending = trendingData.data[0];
          await testArticleBySlug(firstTrending.slug);
        }
      }
    } else {
      console.log('❌ No published articles found! You need to add articles in admin panel.');
    }
  } catch (error) {
    console.error('❌ Error diagnosing trending articles:', error);
  }
};

// Test article persistence after refresh
window.testArticlePersistence = async function() {
  console.log('🔄 Testing article persistence...');

  try {
    // Clear any cache first
    if (window.newsAPI && window.newsAPI.clearCache) {
      window.newsAPI.clearCache();
      console.log('🧹 Cleared API cache');
    }

    // Test direct database connection
    const response = await fetch('http://localhost:3000/api/articles?status=published&limit=20&_t=' + Date.now());
    const data = await response.json();

    console.log('📊 Database persistence test:');
    console.log('- Response status:', response.status);
    console.log('- Response ok:', response.ok);
    console.log('- Data success:', data.success);
    console.log('- Articles found:', data.data ? data.data.length : 0);

    if (data.success && data.data && data.data.length > 0) {
      console.log('✅ Articles are persisting in database!');
      console.log('📰 Current articles in database:');

      data.data.forEach((article, index) => {
        const createdDate = new Date(article.createdAt).toLocaleString();
        const updatedDate = new Date(article.updatedAt).toLocaleString();
        console.log(`${index + 1}. "${article.title}"`);
        console.log(`   📅 Created: ${createdDate}`);
        console.log(`   📝 Updated: ${updatedDate}`);
        console.log(`   🔗 Slug: ${article.slug}`);
        console.log(`   📊 Status: ${article.status}`);
        console.log(`   🏷️ Category: ${article.category_name || 'None'}`);
        console.log(`   ⭐ Featured: ${article.isFeatured || false}`);
        console.log(`   📈 Trending: ${article.isTrending || false}`);
        console.log(`   🚨 Breaking: ${article.isBreaking || false}`);
        console.log('   ---');
      });

      // Test if frontend can load them
      console.log('🔄 Testing frontend loading...');
      await refreshAllContent();

    } else {
      console.log('❌ No articles found in database!');
      console.log('💡 This could mean:');
      console.log('1. Articles were not saved properly');
      console.log('2. Database connection issue');
      console.log('3. Articles have wrong status (not "published")');
      console.log('4. Database was reset/cleared');
    }

  } catch (error) {
    console.error('❌ Error testing article persistence:', error);
    console.log('💡 This suggests a database or API connection issue');
  }
};

// Helper function to refresh all dynamic content
window.refreshAllContent = async function() {
  console.log('🔄 Refreshing all dynamic content from admin panel...');

  // Clear API cache first to ensure fresh data
  if (window.newsAPI && window.newsAPI.clearCache) {
    window.newsAPI.clearCache();
    console.log('🧹 Cleared API cache');
  }

  try {
    // Reload featured articles
    if (typeof FeaturedArticle !== 'undefined') {
      console.log('🔄 Reloading featured articles...');
      await FeaturedArticle.loadFeaturedArticle();
    }

    // Reload breaking news
    if (typeof BreakingNewsTicker !== 'undefined') {
      console.log('🔄 Reloading breaking news...');
      await BreakingNewsTicker.loadBreakingNews();
    }

    // Reload news grids
    if (typeof NewsGrid !== 'undefined') {
      console.log('🔄 Reloading trending news...');
      await NewsGrid.loadTrendingNews();
      console.log('🔄 Reloading latest news...');
      await NewsGrid.loadLatestNews();
    }

    // Reload categories
    if (typeof CategoryManager !== 'undefined') {
      console.log('🔄 Reloading categories...');
      await CategoryManager.loadCategories();
    }

    console.log('✅ All content refreshed successfully!');
  } catch (error) {
    console.error('❌ Error refreshing content:', error);
  }
};

// Dynamic Categories Management - ADMIN PANEL CONTROLLED
const CategoryManager = {
  async init() {
    await this.loadCategories();
  },

  async loadCategories() {
    console.log('🔄 Loading categories from admin panel...');
    try {
      const response = await newsAPI.getCategories();
      if (response.success && response.data.length > 0) {
        console.log('✅ Found', response.data.length, 'categories from admin panel');
        this.updateCategoryMenus(response.data);
        this.updateCategoryFilters(response.data);
      } else {
        console.log('⚠️ No categories found in admin panel');
        this.showNoCategoriesMessage();
      }
    } catch (error) {
      console.error('❌ Error loading categories from admin panel:', error);
      this.showNoCategoriesMessage();
    }
  },

  updateCategoryMenus(categories) {
    console.log('🔄 Updating category menus with', categories.length, 'categories');

    // Update main navigation dropdown
    const navDropdown = document.querySelector('.nav-menu .dropdown-menu');
    if (navDropdown) {
      const categoryLinks = categories.map(category =>
        `<li><a href="category.html?cat=${category.slug}" data-category="${category.slug}">${category.name}</a></li>`
      ).join('');
      navDropdown.innerHTML = categoryLinks;
      console.log('✅ Updated navigation dropdown');
    }

    // Update footer categories
    const footerCategories = document.querySelector('.footer-section ul');
    if (footerCategories && footerCategories.parentElement.querySelector('h4[data-translate="categories"]')) {
      const footerLinks = categories.map(category =>
        `<li><a href="category.html?cat=${category.slug}" data-category="${category.slug}">${category.name}</a></li>`
      ).join('');
      footerCategories.innerHTML = footerLinks;
      console.log('✅ Updated footer categories');
    }
  },

  updateCategoryFilters(categories) {
    console.log('🔄 Updating category filters');

    // Add "All" option first
    const allCategories = [
      { slug: 'all', name: 'All' },
      ...categories
    ];

    // Update any category filter buttons
    const categoryFilters = document.querySelectorAll('.category-filter, .quick-category-btn');
    categoryFilters.forEach(filter => {
      if (filter.parentElement) {
        const container = filter.parentElement;
        const filterButtons = allCategories.map(category =>
          `<button class="quick-category-btn ${category.slug === 'all' ? 'active' : ''}" data-category="${category.slug}">${category.name}</button>`
        ).join('');
        container.innerHTML = filterButtons;

        // Bind click events to new buttons
        container.querySelectorAll('.quick-category-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            // Remove active class from all buttons
            container.querySelectorAll('.quick-category-btn').forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');

            // Filter articles by category
            const category = btn.getAttribute('data-category');
            if (typeof NewsGrid !== 'undefined' && NewsGrid.filterArticles) {
              NewsGrid.filterArticles(category);
            }
          });
        });

        console.log('✅ Updated category filters with', allCategories.length, 'options');
      }
    });
  },

  showNoCategoriesMessage() {
    const navDropdown = document.querySelector('.nav-menu .dropdown-menu');
    if (navDropdown) {
      navDropdown.innerHTML = `
        <li><a href="/admin" style="color: var(--text-muted); font-style: italic;">
          No categories found - Add from admin panel
        </a></li>
      `;
    }
  }
};

// Show debug panel (press Ctrl+Shift+D)
window.showDebugPanel = function() {
  const debugPanel = document.getElementById('debugPanel');
  if (debugPanel) {
    debugPanel.style.display = debugPanel.style.display === 'none' ? 'block' : 'none';
  }
};

// Add keyboard shortcut for debug panel
document.addEventListener('keydown', function(e) {
  if (e.ctrlKey && e.shiftKey && e.key === 'D') {
    e.preventDefault();
    showDebugPanel();
  }
});

// Admin Panel Integration Functions

function showAdminPanelError() {
  const errorDiv = document.createElement('div');
  errorDiv.innerHTML = `
    <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 30px; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); z-index: 10000; text-align: center; max-width: 400px;">
      <div style="color: #dc3545; font-size: 3rem; margin-bottom: 15px;">⚠️</div>
      <h3 style="color: #dc3545; margin-bottom: 15px;">Admin Panel Connection Error</h3>
      <p style="color: #666; margin-bottom: 20px;">Cannot load content from admin panel. Please ensure the admin panel is accessible.</p>
      <a href="/admin" style="background: #007bff; color: white; padding: 10px 20px; border-radius: 5px; text-decoration: none; display: inline-block;">Go to Admin Panel</a>
    </div>
  `;
  document.body.appendChild(errorDiv);
}

// Export for global use
window.NewsGrid = NewsGrid;

// Global notification system with connection status
window.showGlobalError = function(message, type = 'error') {
  // Remove existing notifications of the same type
  const existingNotifications = document.querySelectorAll(`.global-error-notification.notification-${type}`);
  existingNotifications.forEach(notification => notification.remove());

  // Create notification
  const notification = document.createElement('div');
  notification.className = `global-error-notification notification-${type}`;

  const backgroundColor = type === 'success' ? '#28a745' : '#dc3545';
  const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle';
  const autoRemoveTime = type === 'success' ? 3000 : (type === 'error' ? 0 : 10000); // Don't auto-remove errors

  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    background-color: ${backgroundColor};
    color: white;
    padding: 15px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    max-width: 400px;
    font-size: 14px;
    line-height: 1.4;
    animation: slideInRight 0.3s ease-out;
  `;

  // Add pulsing animation for connection errors
  if (type === 'error' && message.includes('Connection')) {
    notification.style.animation = 'slideInRight 0.3s ease-out, pulse 2s infinite';
  }

  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 10px;">
      <i class="fas ${icon}"></i>
      <span>${message}</span>
      <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer; padding: 0; margin-left: auto; font-size: 16px;">&times;</button>
    </div>
  `;

  document.body.appendChild(notification);

  // Auto remove only for success messages
  if (autoRemoveTime > 0) {
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, autoRemoveTime);
  }
};

// Add CSS for pulse animation
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.7; }
    100% { opacity: 1; }
  }
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
`;
document.head.appendChild(style);

// Test backend connection
window.testBackendConnection = async function() {
  console.log('🔍 Testing backend connection...');
  try {
    const response = await fetch('http://localhost:3000/api/health', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 5000 // 5 second timeout
    });

    const data = await response.json();

    if (response.ok && data.status === 'OK') {
      console.log('✅ Backend connection successful:', data);
      // Only show success message if explicitly requested (not during monitoring)
      if (arguments[0] === true) {
        window.showGlobalError('Backend connection successful!', 'success');
      }
      return true;
    } else {
      console.log('❌ Backend responded but with error:', data);
      if (arguments[0] === true) {
        window.showGlobalError('Backend responded but with error. Check server logs.');
      }
      return false;
    }
  } catch (error) {
    console.error('❌ Backend connection failed:', error);
    if (arguments[0] === true) {
      window.showGlobalError('Cannot connect to backend server. Please ensure it\'s running at http://localhost:3000');
    }
    return false;
  }
};

// Global function to force refresh all content
window.refreshAllContent = async function() {
  console.log('🔄 Force refreshing all content...');

  // First test backend connection
  const isConnected = await window.testBackendConnection();
  if (!isConnected) {
    console.log('❌ Backend not available, skipping content refresh');
    return;
  }

  if (window.newsAPI) {
    window.newsAPI.clearCache();
  }
  if (window.NewsGrid) {
    await window.NewsGrid.loadFeaturedNews();
    await window.NewsGrid.loadTrendingNews();
    await window.NewsGrid.loadCategoryNews();
  }
  console.log('✅ All content refreshed');
};

// Connection Monitor - Automatically retry failed connections
window.ConnectionMonitor = {
  isMonitoring: false,
  retryInterval: 10000, // 10 seconds (more frequent)
  maxRetries: 10, // More retries
  currentRetries: 0,
  lastSuccessTime: Date.now(),
  connectionLost: false,

  start() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;
    this.lastSuccessTime = Date.now();
    this.connectionLost = false;
    console.log('🔍 Starting aggressive connection monitor...');
    this.monitor();
  },

  stop() {
    this.isMonitoring = false;
    this.currentRetries = 0;
    console.log('🛑 Connection monitor stopped');
  },

  async monitor() {
    if (!this.isMonitoring) return;

    try {
      const isConnected = await window.testBackendConnection();

      if (isConnected) {
        // Connection successful
        if (this.connectionLost) {
          console.log('🎉 Connection restored! Refreshing all content...');
          window.showGlobalError('Connection restored! Refreshing content...', 'success');

          // Clear any error states
          this.connectionLost = false;
          this.currentRetries = 0;

          // Refresh all content
          if (window.newsAPI) {
            window.newsAPI.clearCache();
            await window.refreshAllContent();
          }
        }
        this.lastSuccessTime = Date.now();
        this.currentRetries = 0;

      } else {
        // Connection failed
        this.currentRetries++;

        if (!this.connectionLost) {
          this.connectionLost = true;
          console.log('❌ Backend connection lost! Starting recovery...');
          window.showGlobalError('Connection lost. Retrying...', 'error');
        }

        console.log(`🔄 Retry attempt ${this.currentRetries}/${this.maxRetries}`);

        if (this.currentRetries >= this.maxRetries) {
          console.log('❌ Max retries reached. Please restart the backend server.');
          window.showGlobalError('Backend server appears to be down. Please restart it.', 'error');
          this.stop();
          return;
        }
      }
    } catch (error) {
      console.error('❌ Connection monitor error:', error);
      this.currentRetries++;
    }

    // Schedule next check (faster when connection is lost)
    const nextCheckDelay = this.connectionLost ? 5000 : this.retryInterval;
    setTimeout(() => this.monitor(), nextCheckDelay);
  }
};

// Add keyboard shortcut to show debug panel (Ctrl+Shift+D)
document.addEventListener('keydown', function(event) {
  if (event.ctrlKey && event.shiftKey && event.key === 'D') {
    const debugPanel = document.getElementById('debugPanel');
    if (debugPanel) {
      debugPanel.style.display = debugPanel.style.display === 'none' ? 'block' : 'none';
    }
  }
});

// Handle page visibility changes to optimize monitoring
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    console.log('📱 Page hidden, pausing connection monitor');
    window.ConnectionMonitor.stop();
  } else {
    console.log('📱 Page visible, resuming connection monitor');
    setTimeout(() => {
      window.ConnectionMonitor.start();
    }, 1000);
  }
});

// Start connection monitoring after page load
window.addEventListener('load', () => {
  setTimeout(() => {
    window.ConnectionMonitor.start();
  }, 5000); // Start monitoring after 5 seconds
});

// Add error boundary for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Unhandled promise rejection:', event.reason);
  // Prevent the default browser behavior
  event.preventDefault();
});
