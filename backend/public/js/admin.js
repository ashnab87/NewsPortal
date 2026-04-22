// ===== MAIN ADMIN APPLICATION =====

class AdminApp {
  constructor() {
    this.currentPage = 'dashboard';
    this.sidebarCollapsed = false;
  }

  init() {
    this.bindEvents();
    this.loadPage('dashboard');
  }

  bindEvents() {
    // Sidebar navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        if (page) {
          this.loadPage(page);
          this.setActiveNavLink(link);
        }
      });
    });

    // User profile dropdown (simple logout)
    const userProfile = document.getElementById('userProfile');
    if (userProfile) {
      userProfile.addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
          this.logout();
        }
      });
    }

    // Handle window resize
    window.addEventListener('resize', this.handleResize.bind(this));
  }

  setActiveNavLink(activeLink) {
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });

    // Add active class to clicked link
    activeLink.classList.add('active');
  }

  logout() {
    console.log('🔄 Logging out...');

    // Clear authentication
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');

    // Clear API token
    if (window.api) {
      window.api.setToken(null);
    }

    console.log('✅ Logout complete, reloading page');

    // Redirect to login
    window.location.reload();
  }

  handleResize() {
    if (window.innerWidth > 768) {
      const sidebar = document.querySelector('.sidebar');
      sidebar.classList.remove('active');
    }
  }

  loadPage(pageName) {
    // Update page title
    this.updatePageTitle(pageName);

    // Show/hide pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
      page.classList.remove('active');
    });

    const targetPage = document.getElementById(`${pageName}Page`);
    if (targetPage) {
      targetPage.classList.add('active');
    }

    // Load page content
    this.currentPage = pageName;
    this.loadPageContent(pageName);

    // Close sidebar on mobile after navigation
    if (window.innerWidth <= 768) {
      const sidebar = document.getElementById('sidebar');
      if (sidebar) {
        sidebar.classList.remove('show');
      }
    }
  }

  updatePageTitle(pageName) {
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
      const titles = {
        dashboard: 'Dashboard',
        articles: 'Articles',
        categories: 'Categories',
        comments: 'Comments',
        media: 'Media',
        users: 'Users',
        settings: 'Settings'
      };
      pageTitle.textContent = titles[pageName] || 'Dashboard';
    }
  }

  async loadPageContent(pageName) {
    try {
      switch (pageName) {
        case 'dashboard':
          if (window.dashboardManager) {
            await window.dashboardManager.loadDashboard();
          }
          break;
        case 'articles':
          if (window.articlesManager) {
            await window.articlesManager.loadArticles();
          }
          break;
        case 'categories':
          if (window.categoriesManager) {
            await window.categoriesManager.loadCategories();
          }
          break;
        case 'comments':
          if (window.commentsManager) {
            await window.commentsManager.loadComments();
          }
          break;
        case 'media':
          if (window.mediaManager) {
            await window.mediaManager.loadMedia();
          }
          break;
        case 'users':
          if (window.usersManager && window.authManager.canManageUsers()) {
            await window.usersManager.loadUsers();
          }
          break;
        case 'live-news':
          if (window.liveNewsManager) {
            await window.liveNewsManager.loadLiveNews();
          }
          break;
        case 'settings':
          if (window.authManager.canManageUsers()) {
            this.loadSettings();
          }
          break;
      }
    } catch (error) {
      console.error(`Error loading ${pageName} page:`, error);
      this.showError(`Failed to load ${pageName} page`);
    }
  }

  loadSettings() {
    const settingsContent = document.querySelector('.settings-content');
    settingsContent.innerHTML = `
      <div class="settings-section">
        <h3>Site Settings</h3>
        <div class="form-group">
          <label>Site Name</label>
          <input type="text" value="NewsPortal" class="form-control">
        </div>
        <div class="form-group">
          <label>Site Description</label>
          <textarea class="form-control">Your trusted source for news</textarea>
        </div>
        <button class="btn btn-primary">Save Settings</button>
      </div>
    `;
  }

  showError(message) {
    console.error('🚨 Admin Error:', message);
    // Create and show error notification
    const notification = document.createElement('div');
    notification.className = 'notification error';
    notification.innerHTML = `
      <i class="fas fa-exclamation-circle"></i>
      <span>${message}</span>
      <button class="notification-close">&times;</button>
    `;

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 5000);

    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    });
  }

  showSuccess(message) {
    // Create and show success notification
    const notification = document.createElement('div');
    notification.className = 'notification success';
    notification.innerHTML = `
      <i class="fas fa-check-circle"></i>
      <span>${message}</span>
      <button class="notification-close">&times;</button>
    `;

    document.body.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);

    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    });
  }

  showModal(title, content, actions = []) {
    const modalContainer = document.getElementById('modalContainer');
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
        <div class="modal-footer">
          ${actions.map(action => `
            <button class="btn ${action.class || 'btn-secondary'}" data-action="${action.action}">
              ${action.text}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    modalContainer.appendChild(modal);

    // Close modal events
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => this.closeModal(modal));

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeModal(modal);
      }
    });

    // Action buttons
    const actionBtns = modal.querySelectorAll('[data-action]');
    actionBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.target.dataset.action;
        if (action === 'close') {
          this.closeModal(modal);
        } else {
          // Emit custom event for action handling
          modal.dispatchEvent(new CustomEvent('modalAction', {
            detail: { action, modal }
          }));
        }
      });
    });

    return modal;
  }

  closeModal(modal) {
    if (modal && modal.parentNode) {
      modal.parentNode.removeChild(modal);
    }
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  }

  formatNumber(num) {
    return new Intl.NumberFormat().format(num);
  }

  truncateText(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }
}

// Initialize admin app
window.adminApp = new AdminApp();

// Add notification styles
const notificationStyles = `
  .notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 10000;
    min-width: 300px;
    animation: slideIn 0.3s ease;
  }
  
  .notification.success {
    border-left: 4px solid #10b981;
  }
  
  .notification.error {
    border-left: 4px solid #ef4444;
  }
  
  .notification i {
    font-size: 18px;
  }
  
  .notification.success i {
    color: #10b981;
  }
  
  .notification.error i {
    color: #ef4444;
  }
  
  .notification-close {
    background: none;
    border: none;
    font-size: 18px;
    cursor: pointer;
    color: #64748b;
    margin-left: auto;
  }
  
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;

// Add modal styles
const modalStyles = `
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  }
  
  .modal {
    background: white;
    border-radius: 12px;
    box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
    max-width: 500px;
    width: 90%;
    max-height: 90vh;
    overflow: hidden;
    animation: modalIn 0.3s ease;
  }
  
  .modal-header {
    padding: 20px;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .modal-header h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
  }
  
  .modal-close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #64748b;
  }
  
  .modal-body {
    padding: 20px;
    max-height: 60vh;
    overflow-y: auto;
  }
  
  .modal-footer {
    padding: 20px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }
  
  @keyframes modalIn {
    from {
      transform: scale(0.9);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles + modalStyles;
document.head.appendChild(styleSheet);
