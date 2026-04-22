// ===== SAVED ARTICLES PAGE FUNCTIONALITY =====

// Saved Articles Manager
const SavedArticlesManager = {
  savedArticles: [],
  currentSort: 'newest',

  init() {
    this.loadSavedArticles();
    this.bindEvents();
    this.renderSavedArticles();
    this.updateStats();
  },

  // Load saved articles from localStorage
  loadSavedArticles() {
    const bookmarks = localStorage.getItem('newsportal-bookmarks');
    if (bookmarks) {
      const bookmarkData = JSON.parse(bookmarks);

      // Use the bookmark data directly since it now contains all necessary info
      this.savedArticles = bookmarkData.map(bookmark => {
        // Handle both old and new bookmark structures
        return {
          id: bookmark.id,
          slug: bookmark.slug || bookmark.id,
          title: bookmark.title || 'Untitled',
          excerpt: bookmark.excerpt || '',
          image: bookmark.image || '',
          category: bookmark.category || 'News',
          publishDate: bookmark.publishDate || bookmark.bookmarkedAt,
          author: bookmark.author || { name: 'NewsPortal' },
          bookmarkedAt: bookmark.bookmarkedAt ? new Date(bookmark.bookmarkedAt) : new Date(),
          readingTime: bookmark.readingTime || 5
        };
      });
    }
  },

  // Bind event listeners
  bindEvents() {
    // Sort dropdown
    const sortSelect = document.getElementById('sortSavedArticles');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.currentSort = e.target.value;
        this.renderSavedArticles();
      });
    }

    // Clear all bookmarks
    const clearAllBtn = document.getElementById('clearAllBookmarks');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        this.clearAllBookmarks();
      });
    }

    // Listen for bookmark changes from other pages
    window.addEventListener('storage', (e) => {
      if (e.key === 'newsportal-bookmarks') {
        this.loadSavedArticles();
        this.renderSavedArticles();
        this.updateStats();
      }
    });

    // Listen for bookmark events from the same page
    document.addEventListener('bookmarkChanged', () => {
      this.loadSavedArticles();
      this.renderSavedArticles();
      this.updateStats();
    });
  },

  // Render saved articles
  renderSavedArticles() {
    const container = document.getElementById('savedArticlesGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (!container || !emptyState) return;

    if (this.savedArticles.length === 0) {
      container.style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    container.style.display = 'grid';
    emptyState.style.display = 'none';

    // Sort articles
    const sortedArticles = this.sortArticles([...this.savedArticles]);

    // Render articles
    container.innerHTML = sortedArticles.map(article => this.createSavedArticleCard(article)).join('');

    // Bind bookmark buttons
    this.bindBookmarkButtons();
  },

  // Sort articles based on current sort option
  sortArticles(articles) {
    switch (this.currentSort) {
      case 'newest':
        return articles.sort((a, b) => new Date(b.bookmarkedAt) - new Date(a.bookmarkedAt));
      case 'oldest':
        return articles.sort((a, b) => new Date(a.bookmarkedAt) - new Date(b.bookmarkedAt));
      case 'title':
        const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
        return articles.sort((a, b) => {
          const titleA = typeof a.title === 'object' ? a.title[currentLang] : a.title;
          const titleB = typeof b.title === 'object' ? b.title[currentLang] : b.title;
          return titleA.localeCompare(titleB);
        });
      default:
        return articles;
    }
  },

  // Create saved article card HTML
  createSavedArticleCard(article) {
    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
    const bookmarkedDate = article.bookmarkedAt ? this.formatDate(article.bookmarkedAt) : '';

    // Handle both static and API article structures
    const title = typeof article.title === 'object' ? article.title[currentLang] : article.title;
    const excerpt = typeof article.excerpt === 'object' ? article.excerpt[currentLang] : article.excerpt;
    const linkUrl = article.slug ? `article.html?slug=${article.slug}` : `article.html?id=${article.id}`;

    return `
      <article class="saved-article-card">
        <div class="saved-article-image">
          <img src="${article.image || 'assets/images/default-news.jpg'}" alt="${title}" loading="lazy">
          <span class="saved-article-category">${LanguageManager?.getTranslation(article.category) || article.category}</span>
        </div>
        <div class="saved-article-content">
          <h3 class="saved-article-title">
            <a href="${linkUrl}">${title}</a>
          </h3>
          <p class="saved-article-excerpt">${excerpt}</p>
          <div class="saved-article-meta">
            <div class="saved-article-info">
              <span class="saved-article-author">${article.author?.name || 'NewsPortal'}</span>
              <span class="saved-article-date">${LanguageManager?.formatRelativeTime(article.publishDate) || this.formatDate(article.publishDate)}</span>
              <span class="saved-article-reading-time">${LanguageManager?.getReadingTimeText(article.readingTime) || article.readingTime + ' min read'}</span>
            </div>
            <div class="saved-article-actions">
              <span class="bookmarked-date" title="Bookmarked on ${bookmarkedDate}">
                <i class="fas fa-bookmark"></i>
                ${bookmarkedDate}
              </span>
              <button class="remove-bookmark-btn" data-article-id="${article.id}" title="Remove bookmark">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  },

  // Format date for display
  formatDate(date) {
    const options = {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    };
    return new Date(date).toLocaleDateString('en-US', options);
  },

  // Bind bookmark button events
  bindBookmarkButtons() {
    const removeButtons = document.querySelectorAll('.remove-bookmark-btn');
    removeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const articleId = btn.getAttribute('data-article-id');
        this.removeBookmark(articleId);
      });
    });
  },

  // Remove a single bookmark
  removeBookmark(articleId) {
    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
    const confirmMessage = currentLang === 'ne'
      ? 'के तपाईं यो लेख बुकमार्कबाट हटाउन चाहनुहुन्छ?'
      : 'Are you sure you want to remove this article from bookmarks?';

    if (confirm(confirmMessage)) {
      // Remove from localStorage
      const bookmarks = JSON.parse(localStorage.getItem('newsportal-bookmarks') || '[]');
      const updatedBookmarks = bookmarks.filter(bookmark => bookmark.id !== articleId);
      localStorage.setItem('newsportal-bookmarks', JSON.stringify(updatedBookmarks));

      // Update local array
      this.savedArticles = this.savedArticles.filter(article => article.id !== articleId);

      // Re-render
      this.renderSavedArticles();
      this.updateStats();

      // Show notification
      const successMessage = currentLang === 'ne'
        ? 'लेख बुकमार्कबाट हटाइयो'
        : 'Article removed from bookmarks';
      this.showNotification(successMessage, 'success');

      // Dispatch event for other components
      document.dispatchEvent(new CustomEvent('bookmarkChanged'));
    }
  },

  // Clear all bookmarks
  clearAllBookmarks() {
    if (this.savedArticles.length === 0) return;

    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
    const confirmMessage = currentLang === 'ne'
      ? 'के तपाईं सबै बुकमार्क गरिएका लेखहरू हटाउन चाहनुहुन्छ?'
      : 'Are you sure you want to remove all bookmarked articles?';

    if (confirm(confirmMessage)) {
      // Clear localStorage
      localStorage.removeItem('newsportal-bookmarks');

      // Clear local array
      this.savedArticles = [];

      // Re-render
      this.renderSavedArticles();
      this.updateStats();

      // Show notification
      const successMessage = currentLang === 'ne'
        ? 'सबै बुकमार्कहरू हटाइयो'
        : 'All bookmarks cleared';
      this.showNotification(successMessage, 'success');

      // Dispatch event for other components
      document.dispatchEvent(new CustomEvent('bookmarkChanged'));
    }
  },

  // Update statistics
  updateStats() {
    const countElement = document.getElementById('savedArticlesCount');
    if (countElement) {
      countElement.textContent = this.savedArticles.length;
    }
  },

  // Show notification
  showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.saved-articles-notification');
    if (existingNotification) {
      existingNotification.remove();
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `saved-articles-notification notification-${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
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

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  SavedArticlesManager.init();
});

// Export for global use
window.SavedArticlesManager = SavedArticlesManager;
