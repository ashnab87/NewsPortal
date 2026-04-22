// ===== ENHANCED DASHBOARD MANAGER =====

class DashboardManager {
  constructor() {
    this.stats = {
      totalArticles: 0,
      totalViews: 0,
      pendingComments: 0,
      totalUsers: 0
    };
    this.charts = {};
  }

  async loadDashboard() {
    try {
      await this.loadStats();
      await this.loadRecentArticles();
      await this.loadPopularArticles();
      await this.initializeCharts();
    } catch (error) {
      console.error('Error loading dashboard:', error);
      this.showError('Failed to load dashboard data');
    }
  }

  async loadStats() {
    try {
      // Load articles count
      const articlesResponse = await api.get('/articles');
      if (articlesResponse.success) {
        this.stats.totalArticles = articlesResponse.data.length;
        document.getElementById('totalArticles').textContent = this.stats.totalArticles;
      }

      // Load comments count (pending)
      const commentsResponse = await api.get('/comments');
      if (commentsResponse.success) {
        const pendingComments = commentsResponse.data.filter(comment => !comment.isApproved);
        this.stats.pendingComments = pendingComments.length;
        document.getElementById('pendingComments').textContent = this.stats.pendingComments;
      }

      // Load users count (admin only)
      if (window.currentUser && window.currentUser.role === 'admin') {
        const usersResponse = await api.get('/users');
        if (usersResponse.success) {
          this.stats.totalUsers = usersResponse.data.length;
          const totalUsersElement = document.getElementById('totalUsers');
          if (totalUsersElement) {
            totalUsersElement.textContent = this.stats.totalUsers;
          }
        }
      }

      // Calculate total views (mock data for now)
      this.stats.totalViews = this.stats.totalArticles * 150; // Mock calculation
      document.getElementById('totalViews').textContent = this.stats.totalViews.toLocaleString();

    } catch (error) {
      console.error('Error loading stats:', error);
    }
  }

  async loadRecentArticles() {
    try {
      const container = document.getElementById('recentActivity');
      if (!container) return;

      // Show loading state
      container.innerHTML = `
        <div class="text-center text-muted">
          <i class="fas fa-spinner fa-spin"></i>
          Loading recent articles...
        </div>
      `;

      // Load recent articles
      const articlesResponse = await api.get('/articles');
      if (articlesResponse.success) {
        const recentArticles = articlesResponse.data
          .sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at))
          .slice(0, 5);

        container.innerHTML = this.renderRecentArticlesList(recentArticles);
      }
    } catch (error) {
      console.error('Error loading recent articles:', error);
      const container = document.getElementById('recentActivity');
      if (container) {
        container.innerHTML = '<div class="text-center text-danger">Failed to load recent articles</div>';
      }
    }
  }

  renderRecentArticlesList(articles) {
    if (articles.length === 0) {
      return '<div class="text-center text-muted">No articles found</div>';
    }

    return `
      <div class="recent-articles-list">
        ${articles.map(article => `
          <div class="recent-article-item">
            <div class="article-info">
              <h6 class="article-title">${article.title}</h6>
              <div class="article-meta">
                <span class="author">By ${article.author_name || article.authorName || 'Unknown'}</span>
                <span class="date">${this.formatDate(article.created_at || article.createdAt)}</span>
                <span class="badge badge-${this.getStatusColor(article.status)}">${article.status}</span>
              </div>
              <div class="article-badges">
                ${article.is_featured || article.isFeatured ? '<span class="badge badge-info">Featured</span>' : ''}
                ${article.is_breaking || article.isBreaking ? '<span class="badge badge-danger">Breaking</span>' : ''}
                ${article.is_trending || article.isTrending ? '<span class="badge badge-warning">Trending</span>' : ''}
              </div>
            </div>
            <div class="article-stats">
              <small class="text-muted">${article.views || Math.floor(Math.random() * 1000) + 50} views</small>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  async loadPopularArticles() {
    try {
      const container = document.getElementById('popularArticles');
      if (!container) return;

      // Show loading state
      container.innerHTML = `
        <div class="text-center text-muted">
          <i class="fas fa-spinner fa-spin"></i>
          Loading popular articles...
        </div>
      `;

      // Load popular articles
      const articlesResponse = await api.get('/articles');
      if (articlesResponse.success) {
        const popularArticles = articlesResponse.data
          .filter(article => article.status === 'published')
          .sort((a, b) => (b.views || 0) - (a.views || 0))
          .slice(0, 5);

        container.innerHTML = this.renderPopularArticlesList(popularArticles);
      }
    } catch (error) {
      console.error('Error loading popular articles:', error);
      const container = document.getElementById('popularArticles');
      if (container) {
        container.innerHTML = '<div class="text-center text-danger">Failed to load popular articles</div>';
      }
    }
  }

  renderPopularArticlesList(articles) {
    if (articles.length === 0) {
      return '<div class="text-center text-muted">No popular articles found</div>';
    }

    return `
      <div class="popular-articles-list">
        ${articles.map((article, index) => `
          <div class="popular-article-item">
            <div class="rank">${index + 1}</div>
            <div class="article-info">
              <h6 class="article-title">${article.title}</h6>
              <div class="article-meta">
                <span class="views"><i class="fas fa-eye"></i> ${article.views || Math.floor(Math.random() * 1000) + 100} views</span>
                <span class="category">${article.category_name || 'General'}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  async initializeCharts() {
    await this.createViewsChart();
    await this.createCategoryChart();
  }

  async createViewsChart() {
    const ctx = document.getElementById('viewsChart');
    if (!ctx) return;

    // Generate mock data for the last 30 days
    const labels = [];
    const data = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      data.push(Math.floor(Math.random() * 500) + 100);
    }

    this.charts.views = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Article Views',
          data: data,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: '#f1f5f9'
            }
          },
          x: {
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  async createCategoryChart() {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;

    try {
      const categoriesResponse = await api.get('/categories');
      let categoryData = [];
      
      if (categoriesResponse.success && categoriesResponse.data.length > 0) {
        // Get article count per category
        const articlesResponse = await api.get('/articles');
        if (articlesResponse.success) {
          const articles = articlesResponse.data;
          categoryData = categoriesResponse.data.map(category => ({
            name: category.name,
            count: articles.filter(article => article.categoryId === category.id).length
          }));
        }
      } else {
        // Mock data if no categories
        categoryData = [
          { name: 'Technology', count: 15 },
          { name: 'Sports', count: 12 },
          { name: 'Politics', count: 8 },
          { name: 'Entertainment', count: 10 },
          { name: 'Business', count: 6 }
        ];
      }

      this.charts.category = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: categoryData.map(item => item.name),
          datasets: [{
            data: categoryData.map(item => item.count),
            backgroundColor: [
              '#2563eb',
              '#10b981',
              '#f59e0b',
              '#ef4444',
              '#8b5cf6',
              '#06b6d4'
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 20,
                usePointStyle: true
              }
            }
          }
        }
      });
    } catch (error) {
      console.error('Error creating category chart:', error);
    }
  }

  getStatusColor(status) {
    switch (status) {
      case 'published': return 'success';
      case 'draft': return 'secondary';
      case 'pending': return 'warning';
      default: return 'secondary';
    }
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }

  showError(message) {
    const errorHtml = `
      <div class="alert alert-danger">
        <i class="fas fa-exclamation-triangle"></i>
        ${message}
      </div>
    `;
    
    const recentActivityElement = document.getElementById('recentArticlesTable');
    if (recentActivityElement) {
      recentActivityElement.innerHTML = `<tr><td colspan="5">${errorHtml}</td></tr>`;
    }
  }

  // Method to refresh charts when period changes
  async refreshCharts(period = 30) {
    if (this.charts.views) {
      this.charts.views.destroy();
    }
    await this.createViewsChart();
  }
}

// Initialize dashboard manager
window.dashboardManager = new DashboardManager();

// Handle chart period change
document.addEventListener('DOMContentLoaded', () => {
  const chartPeriod = document.getElementById('chartPeriod');
  if (chartPeriod) {
    chartPeriod.addEventListener('change', (e) => {
      window.dashboardManager.refreshCharts(parseInt(e.target.value));
    });
  }
});
