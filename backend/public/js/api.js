// ===== API CLIENT =====

class APIClient {
  constructor() {
    this.baseURL = '/api';
    this.token = localStorage.getItem('adminToken');
    console.log('🔧 API Client initialized with token:', this.token ? 'Present' : 'None');
  }

  // Set authentication token
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('adminToken', token);
      console.log('💾 Token stored in localStorage');
    } else {
      localStorage.removeItem('adminToken');
      console.log('🗑️ Token removed from localStorage');
    }
  }

  // Get authentication headers
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Make HTTP request
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options
    };

    console.log('📡 API Request:', options.method || 'GET', url);

    try {
      const response = await fetch(url, config);
      console.log('📡 Response status:', response.status, response.statusText);

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Non-JSON response:', text);
        throw new Error(`Expected JSON response but got: ${contentType}. Response: ${text.substring(0, 200)}`);
      }

      const data = await response.json();
      console.log('📡 Response data:', data);

      if (!response.ok) {
        console.log(`❌ Full error details:`, JSON.stringify(data, null, 2));
        if (data.errors) {
          console.log(`❌ Validation errors:`, data.errors);
        }
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('❌ API request failed:', error);

      // Handle JSON parsing errors specifically
      if (error.message.includes('JSON') || error.name === 'SyntaxError') {
        console.error('❌ JSON parsing error - server may have returned HTML or invalid JSON');
        throw new Error('Server returned invalid response. Please check server logs and ensure the API is running correctly.');
      }

      // Handle authentication errors
      if (error.message.includes('401') || error.message.includes('Invalid token')) {
        console.log('🔄 Authentication error, clearing token and reloading');
        this.setToken(null);
        window.location.reload();
      }

      throw error;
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

  // PUT request
  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // PATCH request
  async patch(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE'
    });
  }

  // Upload file
  async upload(endpoint, formData) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {};
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('Upload failed:', error);
      throw error;
    }
  }

  // ===== AUTH ENDPOINTS =====
  async login(email, password) {
    return this.post('/auth/login', { email, password });
  }

  async logout() {
    return this.post('/auth/logout');
  }

  async getCurrentUser() {
    return this.get('/auth/me');
  }

  async verifyToken() {
    console.log('🔄 Verifying token with backend...');
    try {
      const response = await this.get('/auth/me');
      console.log('📡 Token verification response:', response);
      return response;
    } catch (error) {
      console.error('❌ Token verification failed:', error);
      throw error;
    }
  }

  async getCurrentUser() {
    console.log('🔄 Getting current user from backend...');
    try {
      const response = await this.get('/auth/me');
      console.log('📡 Current user response:', response);
      return response;
    } catch (error) {
      console.error('❌ Get current user failed:', error);
      throw error;
    }
  }

  // ===== DASHBOARD ENDPOINTS =====
  async getDashboardStats() {
    return this.get('/dashboard/stats');
  }

  async getRecentActivity(limit = 10) {
    return this.get('/dashboard/activity', { limit });
  }

  async getPopularArticles(limit = 10, days = 30) {
    return this.get('/dashboard/popular', { limit, days });
  }

  async getCategoryStats() {
    return this.get('/dashboard/categories');
  }

  async getMonthlyStats() {
    return this.get('/dashboard/monthly-stats');
  }

  // ===== ARTICLES ENDPOINTS =====
  async getArticles(params = {}) {
    return this.get('/articles', params);
  }

  async getArticle(slug) {
    return this.get(`/articles/${slug}`);
  }

  async createArticle(data) {
    return this.post('/articles', data);
  }

  async updateArticle(id, data) {
    return this.put(`/articles/${id}`, data);
  }

  async deleteArticle(id) {
    return this.delete(`/articles/${id}`);
  }

  // ===== CATEGORIES ENDPOINTS =====
  async getCategories(params = {}) {
    return this.get('/categories', params);
  }

  async getCategory(slug) {
    return this.get(`/categories/${slug}`);
  }

  async createCategory(data) {
    return this.post('/categories', data);
  }

  async updateCategory(id, data) {
    return this.put(`/categories/${id}`, data);
  }

  async deleteCategory(id) {
    return this.delete(`/categories/${id}`);
  }

  // ===== USERS ENDPOINTS =====
  async getUsers(params = {}) {
    return this.get('/users', params);
  }

  async getUser(id) {
    return this.get(`/users/${id}`);
  }

  async createUser(data) {
    return this.post('/users', data);
  }

  async updateUser(id, data) {
    return this.put(`/users/${id}`, data);
  }

  async deleteUser(id) {
    return this.delete(`/users/${id}`);
  }

  // ===== COMMENTS ENDPOINTS =====
  async getComments(params = {}) {
    return this.get('/comments', params);
  }

  async getArticleComments(articleId, params = {}) {
    return this.get(`/comments/article/${articleId}`, params);
  }

  async approveComment(id, approved) {
    return this.patch(`/comments/${id}/approve`, { approved });
  }

  async deleteComment(id) {
    return this.delete(`/comments/${id}`);
  }

  // ===== MEDIA ENDPOINTS =====
  async getMedia(params = {}) {
    return this.get('/media', params);
  }

  async uploadMedia(formData) {
    return this.upload('/media/upload', formData);
  }

  async updateMedia(id, data) {
    return this.put(`/media/${id}`, data);
  }

  async deleteMedia(id) {
    return this.delete(`/media/${id}`);
  }
}

// Create global API instance
window.api = new APIClient();
