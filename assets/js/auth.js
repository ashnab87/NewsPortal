// ===== AUTHENTICATION FUNCTIONALITY =====

// User management
const UserManager = {
  currentUser: null,
  
  init() {
    this.loadCurrentUser();
    this.bindEvents();
  },
  
  // Load current user from localStorage
  loadCurrentUser() {
    const userData = localStorage.getItem('newsportal-user');
    if (userData) {
      this.currentUser = JSON.parse(userData);
    }
  },
  
  // Save user to localStorage
  saveUser(user) {
    this.currentUser = user;
    localStorage.setItem('newsportal-user', JSON.stringify(user));
  },
  
  // Sign in user
  signIn(email, password) {
    // Simulate authentication (in real app, this would be an API call)
    const users = this.getStoredUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      this.saveUser({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || 'assets/images/default-avatar.svg',
        preferences: user.preferences || {}
      });
      return { success: true, user: this.currentUser };
    } else {
      return { success: false, message: 'Invalid email or password' };
    }
  },
  
  // Sign up user
  signUp(name, email, password) {
    const users = this.getStoredUsers();
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
      return { success: false, message: 'User already exists with this email' };
    }
    
    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // In real app, this should be hashed
      avatar: 'assets/images/default-avatar.svg',
      preferences: {},
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('newsportal-users', JSON.stringify(users));
    
    // Auto sign in
    this.saveUser({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      avatar: newUser.avatar,
      preferences: newUser.preferences
    });
    
    return { success: true, user: this.currentUser };
  },
  
  // Sign out user
  signOut() {
    this.currentUser = null;
    localStorage.removeItem('newsportal-user');
  },
  
  // Get stored users
  getStoredUsers() {
    const users = localStorage.getItem('newsportal-users');
    return users ? JSON.parse(users) : [];
  },
  
  // Check if user is signed in
  isSignedIn() {
    return this.currentUser !== null;
  },
  
  // Get current user
  getCurrentUser() {
    return this.currentUser;
  },
  
  // Bind event listeners
  bindEvents() {
    // Form toggle
    const showSignUp = document.getElementById('showSignUp');
    const showSignIn = document.getElementById('showSignIn');
    const signInCard = document.getElementById('signInCard');
    const signUpCard = document.getElementById('signUpCard');
    
    if (showSignUp && showSignIn) {
      showSignUp.addEventListener('click', (e) => {
        e.preventDefault();
        signInCard.classList.add('hidden');
        signUpCard.classList.remove('hidden');
      });
      
      showSignIn.addEventListener('click', (e) => {
        e.preventDefault();
        signUpCard.classList.add('hidden');
        signInCard.classList.remove('hidden');
      });
    }
    
    // Form submissions
    const signInForm = document.getElementById('signInForm');
    const signUpForm = document.getElementById('signUpForm');
    
    if (signInForm) {
      signInForm.addEventListener('submit', (e) => this.handleSignIn(e));
    }
    
    if (signUpForm) {
      signUpForm.addEventListener('submit', (e) => this.handleSignUp(e));
    }
  },
  
  // Handle sign in form submission
  handleSignIn(event) {
    event.preventDefault();
    
    const email = document.getElementById('signInEmail').value.trim();
    const password = document.getElementById('signInPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate inputs
    if (!this.validateEmail(email)) {
      this.showError('signInEmail', 'Please enter a valid email address');
      return;
    }
    
    if (!password) {
      this.showError('signInPassword', 'Please enter your password');
      return;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('.auth-btn');
    this.setLoadingState(submitBtn, true);
    
    // Simulate API delay
    setTimeout(() => {
      const result = this.signIn(email, password);
      
      if (result.success) {
        // Store remember me preference
        if (rememberMe) {
          localStorage.setItem('newsportal-remember', 'true');
        }
        
        // Redirect to home page
        window.location.href = 'index.html';
      } else {
        this.showError('signInPassword', result.message);
        this.setLoadingState(submitBtn, false);
      }
    }, 1000);
  },
  
  // Handle sign up form submission
  handleSignUp(event) {
    event.preventDefault();
    
    const name = document.getElementById('signUpName').value.trim();
    const email = document.getElementById('signUpEmail').value.trim();
    const password = document.getElementById('signUpPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Validate inputs
    if (!name) {
      this.showError('signUpName', 'Please enter your full name');
      return;
    }
    
    if (!this.validateEmail(email)) {
      this.showError('signUpEmail', 'Please enter a valid email address');
      return;
    }
    
    if (password.length < 6) {
      this.showError('signUpPassword', 'Password must be at least 6 characters');
      return;
    }
    
    if (password !== confirmPassword) {
      this.showError('confirmPassword', 'Passwords do not match');
      return;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('.auth-btn');
    this.setLoadingState(submitBtn, true);
    
    // Simulate API delay
    setTimeout(() => {
      const result = this.signUp(name, email, password);
      
      if (result.success) {
        // Redirect to home page
        window.location.href = 'index.html';
      } else {
        this.showError('signUpEmail', result.message);
        this.setLoadingState(submitBtn, false);
      }
    }, 1000);
  },
  
  // Validate email format
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  
  // Show error message
  showError(inputId, message) {
    const input = document.getElementById(inputId);
    const formGroup = input.closest('.form-group');
    
    // Remove existing error
    this.clearError(inputId);
    
    // Add error class
    formGroup.classList.add('error');
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    formGroup.appendChild(errorDiv);
  },
  
  // Clear error message
  clearError(inputId) {
    const input = document.getElementById(inputId);
    const formGroup = input.closest('.form-group');
    
    formGroup.classList.remove('error', 'success');
    const existingError = formGroup.querySelector('.error-message');
    if (existingError) {
      existingError.remove();
    }
  },
  
  // Set loading state for button
  setLoadingState(button, loading) {
    if (loading) {
      button.classList.add('loading');
      button.disabled = true;
    } else {
      button.classList.remove('loading');
      button.disabled = false;
    }
  }
};

// Initialize authentication when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  UserManager.init();

  // Check if user is already signed in
  if (UserManager.isSignedIn()) {
    // Redirect to home page if already signed in
    window.location.href = 'index.html';
    return;
  }

  // Check URL parameters to determine which form to show
  const urlParams = new URLSearchParams(window.location.search);
  const mode = urlParams.get('mode');

  if (mode === 'register' || mode === 'signup') {
    // Show sign up form if register mode is specified
    const signInCard = document.getElementById('signInCard');
    const signUpCard = document.getElementById('signUpCard');

    if (signInCard && signUpCard) {
      signInCard.classList.add('hidden');
      signUpCard.classList.remove('hidden');
    }
  }
});

// Export for global use
window.UserManager = UserManager;
