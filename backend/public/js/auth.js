// ===== AUTHENTICATION MANAGER =====

class AuthManager {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  async init() {
    console.log('🔄 Initializing AuthManager...');

    // Check if user is already logged in
    const token = localStorage.getItem('adminToken');
    console.log('🔍 Checking stored token:', token ? 'Found' : 'Not found');

    if (token) {
      try {
        console.log('🔄 Verifying token...');
        const response = await api.getCurrentUser();
        console.log('📡 Token verification response:', response);

        if (response.success) {
          console.log('✅ Token valid, user authenticated');
          this.currentUser = response.data;
          this.showAdminInterface();
          return;
        } else {
          console.log('❌ Token invalid, clearing storage');
          localStorage.removeItem('adminToken');
        }
      } catch (error) {
        console.error('❌ Token verification failed:', error);
        localStorage.removeItem('adminToken');
      }
    }

    console.log('🔄 Showing login screen');
    this.showLoginScreen();
  }

  showLoginScreen() {
    document.getElementById('loadingScreen').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminInterface').style.display = 'none';
    
    this.bindLoginEvents();
  }

  showAdminInterface() {
    document.getElementById('loadingScreen').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminInterface').style.display = 'flex';
    
    this.updateUserInfo();
    this.bindInterfaceEvents();
    
    // Initialize admin interface
    if (window.adminApp) {
      window.adminApp.init();
    }
  }

  bindLoginEvents() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', this.handleLogin.bind(this));
    }
  }

  bindInterfaceEvents() {
    // Logout button
    const logoutLink = document.getElementById('logoutLink');
    if (logoutLink) {
      logoutLink.addEventListener('click', this.handleLogout.bind(this));
    }

    // User menu toggle
    const userMenuToggle = document.querySelector('.user-menu-toggle');
    const userMenu = document.querySelector('.user-menu');
    
    if (userMenuToggle && userMenu) {
      userMenuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        userMenu.classList.toggle('active');
      });

      // Close menu when clicking outside
      document.addEventListener('click', () => {
        userMenu.classList.remove('active');
      });
    }
  }

  async handleLogin(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const email = formData.get('email');
    const password = formData.get('password');
    
    const submitBtn = form.querySelector('.login-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    const errorDiv = document.getElementById('loginError');
    
    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-block';
    errorDiv.style.display = 'none';
    
    try {
      console.log('🔄 Attempting login with:', email);
      const response = await api.login(email, password);
      console.log('📡 Login response:', response);

      if (response.success) {
        console.log('✅ Login successful');

        // Store token and user info with consistent key names
        localStorage.setItem('adminToken', response.data.token);
        localStorage.setItem('adminUser', JSON.stringify(response.data.user));
        api.setToken(response.data.token);
        this.currentUser = response.data.user;

        console.log('💾 Stored token and user data');

        // Show admin interface
        this.showAdminInterface();
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error);

      // Show user-friendly error messages
      let errorMessage = 'Login failed. Please try again.';

      if (error.message.includes('Invalid email or password')) {
        errorMessage = 'Invalid email or password. Please check your credentials.';
      } else if (error.message.includes('Account is deactivated')) {
        errorMessage = 'Your account has been deactivated. Please contact an administrator.';
      } else if (error.message.includes('Server returned invalid response')) {
        errorMessage = 'Server error. Please ensure the backend is running and try again.';
      } else if (error.message.includes('fetch')) {
        errorMessage = 'Cannot connect to server. Please check if the backend is running.';
      }

      errorDiv.textContent = errorMessage;
      errorDiv.style.display = 'block';
    } finally {
      // Reset button state
      submitBtn.disabled = false;
      btnText.style.display = 'inline';
      btnLoading.style.display = 'none';
    }
  }

  async handleLogout(event) {
    event.preventDefault();
    
    try {
      await api.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local data
      api.setToken(null);
      this.currentUser = null;
      
      // Show login screen
      this.showLoginScreen();
    }
  }

  updateUserInfo() {
    if (this.currentUser) {
      const userNameElement = document.getElementById('userName');
      if (userNameElement) {
        userNameElement.textContent = this.currentUser.name;
      }

      // Hide admin-only menu items for non-admin users
      const adminOnlyItems = document.querySelectorAll('.admin-only');
      adminOnlyItems.forEach(item => {
        if (this.currentUser.role !== 'admin') {
          item.style.display = 'none';
        } else {
          item.style.display = 'flex';
        }
      });
    }
  }

  getCurrentUser() {
    return this.currentUser;
  }

  hasRole(role) {
    if (!this.currentUser) return false;
    
    const roleHierarchy = {
      'admin': ['admin', 'editor', 'author', 'user'],
      'editor': ['editor', 'author', 'user'],
      'author': ['author', 'user'],
      'user': ['user']
    };
    
    return roleHierarchy[this.currentUser.role]?.includes(role) || false;
  }

  canManageUsers() {
    return this.hasRole('admin');
  }

  canManageCategories() {
    return this.hasRole('editor');
  }

  canManageComments() {
    return this.hasRole('editor');
  }

  canCreateArticles() {
    return this.hasRole('author');
  }
}

// Initialize authentication
window.authManager = new AuthManager();
