// ===== ARTICLES MANAGER =====

class ArticlesManager {
  constructor() {
    this.articles = [];
    this.categories = [];
    this.currentPage = 1;
    this.totalPages = 1;
    this.filters = {
      status: '',
      category: '',
      search: ''
    };
    this.bindEvents();
  }

  bindEvents() {
    // New article button
    const newArticleBtn = document.getElementById('newArticleBtn');
    if (newArticleBtn) {
      newArticleBtn.addEventListener('click', () => this.showArticleModal());
    }

    // Filters
    const statusFilter = document.getElementById('statusFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchFilter = document.getElementById('searchFilter');

    if (statusFilter) {
      statusFilter.addEventListener('change', (e) => {
        this.filters.status = e.target.value;
        this.loadArticles();
      });
    }

    if (categoryFilter) {
      categoryFilter.addEventListener('change', (e) => {
        this.filters.category = e.target.value;
        this.loadArticles();
      });
    }

    if (searchFilter) {
      let searchTimeout;
      searchFilter.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
          this.filters.search = e.target.value;
          this.loadArticles();
        }, 500);
      });
    }
  }

  async loadArticles(page = 1) {
    try {
      this.currentPage = page;
      
      const params = {
        page,
        limit: 20,
        ...this.filters
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') {
          delete params[key];
        }
      });

      const response = await api.getArticles(params);
      
      if (response.success) {
        this.articles = response.data;
        this.totalPages = response.pagination.pages;
        this.updateArticlesTable();
        this.updatePagination();
      }
    } catch (error) {
      console.error('Error loading articles:', error);
      window.adminApp.showError('Failed to load articles');
    }
  }

  async loadCategories() {
    try {
      const response = await api.getCategories({ active_only: 'false' });
      console.log('📂 Categories loaded:', response);

      if (response.success) {
        this.categories = response.data;
        console.log('✅ Categories available:', this.categories.length);
        this.updateCategoryFilter();
      } else {
        console.error('❌ Failed to load categories:', response.message);
      }
    } catch (error) {
      console.error('💥 Error loading categories:', error);
    }
  }

  updateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    if (!categoryFilter) return;

    const options = this.categories.map(category => 
      `<option value="${category.slug}">${category.name}</option>`
    ).join('');

    categoryFilter.innerHTML = `
      <option value="">All Categories</option>
      ${options}
    `;
  }

  updateArticlesTable() {
    const container = document.getElementById('articlesTable');
    if (!container) return;

    if (this.articles.length === 0) {
      container.innerHTML = `
        <div class="text-center text-muted" style="padding: 60px 20px;">
          <i class="fas fa-newspaper" style="font-size: 48px; margin-bottom: 16px; opacity: 0.3;"></i>
          <h3>No articles found</h3>
          <p>Start by creating your first article</p>
          <button class="btn btn-primary" onclick="articlesManager.showCreateModal()">
            <i class="fas fa-plus"></i>
            Create Article
          </button>
        </div>
      `;
      return;
    }

    const gridHTML = `
      <div class="articles-grid">
        ${this.articles.map(article => this.createArticleCard(article)).join('')}
      </div>
    `;

    container.innerHTML = gridHTML;
  }

  createArticleRow(article) {
    const statusClass = {
      'published': 'success',
      'draft': 'warning',
      'archived': 'secondary'
    }[article.status] || 'secondary';

    const publishedDate = article.published_at 
      ? new Date(article.published_at).toLocaleDateString()
      : '-';

    return `
      <tr>
        <td>
          <div class="article-title">
            ${window.adminApp.truncateText(article.title, 50)}
            ${article.is_featured ? '<span class="badge badge-primary">Featured</span>' : ''}
            ${article.is_breaking ? '<span class="badge badge-danger">Breaking</span>' : ''}
            ${article.is_trending ? '<span class="badge badge-info">Trending</span>' : ''}
          </div>
        </td>
        <td>
          <span class="category-badge" style="background-color: ${article.category_color || '#6b7280'}">
            ${article.category_name || 'Uncategorized'}
          </span>
        </td>
        <td>${article.author_name || 'Unknown'}</td>
        <td>
          <span class="status-badge status-${statusClass}">
            ${article.status}
          </span>
        </td>
        <td>${window.adminApp.formatNumber(article.views || 0)}</td>
        <td>${publishedDate}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-sm btn-secondary" onclick="articlesManager.editArticle(${article.id})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="articlesManager.deleteArticle(${article.id})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  createArticleCard(article) {
    const statusClass = {
      'published': 'success',
      'draft': 'warning',
      'archived': 'secondary'
    }[article.status] || 'secondary';

    const publishedDate = article.published_at ?
      new Date(article.published_at).toLocaleDateString() :
      'Not published';

    return `
      <div class="article-card">
        <div class="article-card-image">
          ${this.getArticleImage(article)}
        </div>
        <div class="article-card-content">
          <h4 class="article-card-title">${article.title}</h4>
          <p class="article-card-excerpt">${article.excerpt || 'No excerpt available'}</p>

          <div class="article-card-meta">
            <span><i class="fas fa-folder"></i> ${article.category_name || 'Uncategorized'}</span>
            <span><i class="fas fa-eye"></i> ${article.views || 0} views</span>
          </div>

          <div class="article-badges" style="margin-bottom: 12px;">
            <span class="badge badge-${statusClass}">${article.status}</span>
            ${article.is_featured ? '<span class="badge badge-warning">Featured</span>' : ''}
            ${article.is_breaking ? '<span class="badge badge-danger">Breaking</span>' : ''}
            ${article.is_trending ? '<span class="badge badge-info">Trending</span>' : ''}
          </div>

          <div class="article-card-actions">
            <button class="btn btn-sm btn-secondary" onclick="articlesManager.editArticle(${article.id})" title="Edit Article">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button class="btn btn-sm btn-primary" onclick="window.open('http://localhost:5500/article.html?slug=${article.slug}', '_blank')" title="View on Frontend">
              <i class="fas fa-eye"></i>
              View
            </button>
            <button class="btn btn-sm btn-danger" onclick="articlesManager.deleteArticle(${article.id})" title="Delete Article">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  getArticleImage(article) {
    const imageField = article.image_url || article.featuredImage;

    if (imageField && typeof imageField === 'string') {
      try {
        // Try to parse as JSON first (for complex image data)
        const imageData = JSON.parse(imageField);
        const imageUrl = imageData.url;
        let fullUrl = imageUrl;

        if (imageUrl.startsWith('/uploads/')) {
          fullUrl = `http://localhost:3000${imageUrl}`;
        }

        return `<img src="${fullUrl}" alt="${imageData.alt || article.title}" onerror="this.parentElement.innerHTML='<i class=\\"fas fa-image\\"></i>'">`;
      } catch (e) {
        // If not JSON, treat as direct URL
        let fullUrl = imageField;
        if (imageField.startsWith('/uploads/')) {
          fullUrl = `http://localhost:3000${imageField}`;
        }
        return `<img src="${fullUrl}" alt="${article.title}" onerror="this.parentElement.innerHTML='<i class=\\"fas fa-image\\"></i>'">`;
      }
    }
    return '<i class="fas fa-image"></i>';
  }

  updatePagination() {
    // Add pagination controls if needed
    // This is a simplified version - you can enhance it
  }

  async showArticleModal(article = null) {
    const isEdit = !!article;
    const title = isEdit ? 'Edit Article' : 'New Article';

    // Make sure categories are loaded
    if (!this.categories || this.categories.length === 0) {
      console.log('🔄 Loading categories before showing modal...');
      await this.loadCategories();
      console.log('✅ Categories loaded for modal:', this.categories?.length || 0);
      if (this.categories?.length > 0) {
        console.log('✅ First category:', this.categories[0]);
      }
    }

    // Create a custom large modal
    this.createLargeModal(title, article, isEdit);
  }

  createLargeModal(title, article, isEdit) {
    // Remove any existing modal
    const existingModal = document.querySelector('.large-modal-overlay');
    if (existingModal) {
      existingModal.remove();
    }

    // Create modal HTML
    const modalHTML = `
      <div class="large-modal-overlay">
        <div class="large-modal-content">
          <div class="large-modal-header">
            <h2>${title}</h2>
            <button class="large-modal-close">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="large-modal-body">
            <form id="articleForm">
              <div class="large-form-grid">
                <div class="large-form-left">
                  <div class="large-form-group">
                    <label for="articleTitle">Article Title *</label>
                    <input type="text" id="articleTitle" name="title" required
                           value="${article?.title || ''}"
                           placeholder="Enter your article title here...">
                  </div>

                  <div class="large-form-group">
                    <label for="articleContent">Article Content *</label>
                    <textarea id="articleContent" name="content" required
                              placeholder="Write your full article content here. This is where you'll write the main body of your news article...">${article?.content || ''}</textarea>
                  </div>

                  <div class="large-form-group">
                    <label for="articleExcerpt">Article Summary/Excerpt</label>
                    <textarea id="articleExcerpt" name="excerpt"
                              placeholder="Write a brief summary of your article (optional)...">${article?.excerpt || ''}</textarea>
                  </div>
                </div>

                <div class="large-form-right">
                  <div class="large-form-group">
                    <label for="articleCategory">Category *</label>
                    <select id="articleCategory" name="category_id" required>
                      <option value="">Select Category</option>
                      ${this.categories && this.categories.length > 0 ?
                        this.categories.map(cat =>
                          `<option value="${cat.id}" ${article?.category_id === cat.id ? 'selected' : ''}>${cat.name}</option>`
                        ).join('') :
                        '<option value="" disabled>No categories available</option>'
                      }
                    </select>
                  </div>

                  <div class="large-form-group">
                    <label for="articleStatus">Publication Status</label>
                    <select id="articleStatus" name="status">
                      <option value="draft" ${article?.status === 'draft' ? 'selected' : ''}>Draft</option>
                      <option value="published" ${article?.status === 'published' ? 'selected' : ''}>Published</option>
                      <option value="archived" ${article?.status === 'archived' ? 'selected' : ''}>Archived</option>
                    </select>
                  </div>

                  <div class="large-form-group">
                    <label for="articleImage">Featured Image URL</label>
                    <input type="url" id="articleImage" name="image_url"
                           value="${article?.image_url || ''}"
                           placeholder="https://example.com/image.jpg">
                  </div>

                  <div class="large-form-group">
                    <label>Article Options</label>
                    <div class="large-checkbox-group">
                      <label class="large-checkbox-label">
                        <input type="checkbox" name="is_featured" ${article?.is_featured ? 'checked' : ''}>
                        <span>Featured Article</span>
                      </label>
                      <label class="large-checkbox-label">
                        <input type="checkbox" name="is_breaking" ${article?.is_breaking ? 'checked' : ''}>
                        <span>Breaking News</span>
                      </label>
                      <label class="large-checkbox-label">
                        <input type="checkbox" name="is_trending" ${article?.is_trending ? 'checked' : ''}>
                        <span>Trending News</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div class="large-modal-footer">
            <button type="button" class="large-btn large-btn-secondary large-modal-cancel">
              Cancel
            </button>
            <button type="button" class="large-btn large-btn-primary large-modal-save" data-article='${article ? JSON.stringify(article) : 'null'}'>
              ${isEdit ? 'Update Article' : 'Create Article'}
            </button>
          </div>
        </div>
      </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Add event listeners after modal is created
    const modal = document.querySelector('.large-modal-overlay');
    const closeBtn = modal.querySelector('.large-modal-close');
    const cancelBtn = modal.querySelector('.large-modal-cancel');
    const saveBtn = modal.querySelector('.large-modal-save');

    // Close modal events
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });

    closeBtn.addEventListener('click', () => {
      modal.remove();
    });

    cancelBtn.addEventListener('click', () => {
      modal.remove();
    });

    // Save article event
    saveBtn.addEventListener('click', () => {
      const articleData = saveBtn.getAttribute('data-article');
      const existingArticle = articleData && articleData !== 'null' ? JSON.parse(articleData) : null;

      // Add a simple test first
      console.log('🔥 SAVE BUTTON CLICKED!');
      console.log('🔥 Form exists:', !!document.querySelector('#articleForm'));
      console.log('🔥 Categories available:', this.categories?.length || 0);

      // Use the normal save
      this.saveLargeModalArticle(existingArticle);
    });
  }

  async testCreateArticle() {
    console.log('🧪 Testing article creation with hardcoded data...');

    const testData = {
      title: "Test Article " + Date.now(),
      content: "This is a test article content that should be long enough to pass validation requirements.",
      excerpt: "Test excerpt",
      category_id: 1, // Assuming category 1 exists
      status: "draft",
      image_url: "",
      is_featured: false,
      is_breaking: false,
      is_trending: false
    };

    console.log('🧪 Test data:', testData);

    try {
      const response = await api.createArticle(testData);
      console.log('🧪 Test response:', response);

      if (response.success) {
        window.adminApp.showSuccess('Test article created successfully!');
        document.querySelector('.large-modal-overlay').remove();
        this.loadArticles(this.currentPage);
      } else {
        console.error('🧪 Test failed:', response);
        window.adminApp.showError('Test failed: ' + response.message);
      }
    } catch (error) {
      console.error('🧪 Test error:', error);
      window.adminApp.showError('Test error: ' + error.message);
    }
  }

  async saveLargeModalArticle(existingArticle = null) {
    try {
      const form = document.querySelector('#articleForm');
      const formData = new FormData(form);

      const categoryId = formData.get('category_id');
      const articleData = {
        title: formData.get('title')?.trim() || '',
        excerpt: formData.get('excerpt')?.trim() || '',
        content: formData.get('content')?.trim() || '',
        category_id: categoryId && categoryId !== '' ? parseInt(categoryId) : null,
        status: formData.get('status') || 'draft',
        image_url: formData.get('image_url')?.trim() || '',
        is_featured: formData.has('is_featured'),
        is_breaking: formData.has('is_breaking'),
        is_trending: formData.has('is_trending')
      };

      // Validate required fields on frontend
      if (!articleData.title) {
        window.adminApp.showError('Title is required');
        return;
      }
      if (!articleData.content) {
        window.adminApp.showError('Content is required');
        return;
      }
      if (!articleData.category_id) {
        window.adminApp.showError('Please select a category. Available categories: ' + (this.categories?.length || 0));
        return;
      }

      // Check if category exists
      const categoryExists = this.categories?.find(cat => cat.id === articleData.category_id);
      if (!categoryExists) {
        window.adminApp.showError('Selected category does not exist. Please select a valid category.');
        return;
      }

      console.log('📝 Sending article data:', articleData);
      console.log('📝 Article data JSON:', JSON.stringify(articleData, null, 2));

      let response;
      if (existingArticle) {
        response = await api.updateArticle(existingArticle.id, articleData);
      } else {
        response = await api.createArticle(articleData);
      }

      console.log('📡 Server response:', response);

      if (response.success) {
        document.querySelector('.large-modal-overlay').remove();
        window.adminApp.showSuccess(
          existingArticle ? 'Article updated successfully' : 'Article created successfully'
        );
        this.loadArticles(this.currentPage);
      } else {
        console.error('❌ Server error:', response);
        let errorMessage = response.message || 'Failed to save article';
        if (response.errors && response.errors.length > 0) {
          errorMessage += '\n\nValidation errors:\n' + response.errors.map(err => `• ${err.msg}`).join('\n');
        }
        window.adminApp.showError(errorMessage);
      }
    } catch (error) {
      console.error('💥 Error saving article:', error);
      let errorMessage = error.message || 'Failed to save article';

      // Try to extract validation errors from the error
      if (error.message && error.message.includes('Validation failed')) {
        errorMessage = 'Please check the following:\n• Title must be 3-255 characters\n• Content must be at least 10 characters\n• Category must be selected\n• All required fields must be filled';
      }

      window.adminApp.showError(errorMessage);
    }
  }

  showImagePreview(url, previewContainer, previewImg) {
    let imageUrl = url;

    // Convert relative URLs to full URLs for preview
    if (imageUrl.startsWith('/uploads/')) {
      imageUrl = `http://localhost:3000${imageUrl}`;
    } else if (imageUrl.startsWith('uploads/')) {
      imageUrl = `http://localhost:3000/${imageUrl}`;
    }

    previewImg.onload = () => {
      previewContainer.style.display = 'block';
    };
    previewImg.onerror = () => {
      previewContainer.style.display = 'none';
    };
    previewImg.src = imageUrl;
  }

  async selectFromMedia() {
    try {
      // Load media files
      const response = await api.get('/media?limit=50');
      if (!response.success) {
        throw new Error('Failed to load media files');
      }

      const mediaFiles = response.data.filter(file => file.mime_type.startsWith('image/'));

      if (mediaFiles.length === 0) {
        window.adminApp.showError('No images found in media library. Please upload some images first.');
        return;
      }

      const content = `
        <div class="media-selector-grid">
          ${mediaFiles.map(file => `
            <div class="media-selector-item" data-url="/uploads/${file.filename}">
              <img src="http://localhost:3000/uploads/${file.filename}" alt="${file.alt_text || file.original_name}" loading="lazy">
              <div class="media-selector-info">
                <div class="media-name">${file.original_name}</div>
                <div class="media-size">${this.formatFileSize(file.size)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      const actions = [
        { text: 'Cancel', action: 'close', class: 'btn-secondary' },
        { text: 'Select', action: 'select', class: 'btn-primary' }
      ];

      const modal = window.adminApp.showModal('Select Image', content, actions);
      let selectedUrl = null;

      // Handle media item selection
      modal.querySelectorAll('.media-selector-item').forEach(item => {
        item.addEventListener('click', () => {
          // Remove previous selection
          modal.querySelectorAll('.media-selector-item').forEach(i => i.classList.remove('selected'));
          // Add selection to clicked item
          item.classList.add('selected');
          selectedUrl = item.dataset.url;
        });
      });

      modal.addEventListener('modalAction', (e) => {
        if (e.detail.action === 'select' && selectedUrl) {
          // Update the image input in the article form
          const articleImageInput = document.querySelector('#articleImage');
          if (articleImageInput) {
            articleImageInput.value = selectedUrl;
            articleImageInput.dispatchEvent(new Event('input'));
          }
          window.adminApp.closeModal(modal);
        }
      });

    } catch (error) {
      console.error('Error loading media:', error);
      window.adminApp.showError('Failed to load media library');
    }
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  uploadImage() {
    const fileInput = document.getElementById('imageUpload');
    if (!fileInput) return;

    fileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith('image/')) {
        window.adminApp.showError('Please select an image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        window.adminApp.showError('Image size must be less than 5MB');
        return;
      }

      try {
        // Show loading
        const loadingModal = window.adminApp.showModal('Uploading Image', '<div class="text-center"><i class="fas fa-spinner fa-spin"></i> Uploading image...</div>', []);

        // Upload the file
        const formData = new FormData();
        formData.append('file', file);
        formData.append('alt_text', file.name);

        const response = await fetch('/api/media/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
          },
          body: formData
        });

        const result = await response.json();

        window.adminApp.closeModal(loadingModal);

        if (result.success) {
          // Update the image input with the uploaded file URL
          const articleImageInput = document.querySelector('#articleImage');
          if (articleImageInput) {
            articleImageInput.value = result.data.url;
            articleImageInput.dispatchEvent(new Event('input'));
          }
          window.adminApp.showSuccess('Image uploaded successfully!');
        } else {
          throw new Error(result.message || 'Upload failed');
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        window.adminApp.showError('Failed to upload image: ' + error.message);
      }

      // Reset file input
      fileInput.value = '';
    };

    fileInput.click();
  }

  async saveArticle(modal, existingArticle = null) {
    const form = modal.querySelector('#articleForm');
    const formData = new FormData(form);
    
    // Handle featured image properly
    let image_url = formData.get('image_url');
    if (image_url && image_url.trim()) {
      image_url = image_url.trim();

      // If it's just a filename, add the uploads path
      if (!image_url.startsWith('http') && !image_url.startsWith('/uploads/') && !image_url.startsWith('assets/')) {
        image_url = `/uploads/${image_url}`;
      }
    }

    const articleData = {
      title: formData.get('title'),
      excerpt: formData.get('excerpt'),
      content: formData.get('content'),
      category_id: parseInt(formData.get('category_id')),
      status: formData.get('status'),
      image_url: image_url,
      is_featured: formData.has('is_featured'),
      is_breaking: formData.has('is_breaking'),
      is_trending: formData.has('is_trending')
    };

    try {
      let response;
      if (existingArticle) {
        response = await api.updateArticle(existingArticle.id, articleData);
      } else {
        response = await api.createArticle(articleData);
      }

      if (response.success) {
        window.adminApp.closeModal(modal);
        window.adminApp.showSuccess(
          existingArticle ? 'Article updated successfully' : 'Article created successfully'
        );
        this.loadArticles(this.currentPage);
      }
    } catch (error) {
      console.error('Error saving article:', error);
      window.adminApp.showError(error.message || 'Failed to save article');
    }
  }

  async editArticle(id) {
    const article = this.articles.find(a => a.id === id);
    if (article) {
      this.showArticleModal(article);
    }
  }

  async deleteArticle(id) {
    const article = this.articles.find(a => a.id === id);
    if (!article) return;

    const modal = window.adminApp.showModal(
      'Delete Article',
      `<p>Are you sure you want to delete "<strong>${article.title}</strong>"?</p>
       <p class="text-danger">This action cannot be undone.</p>`,
      [
        { text: 'Cancel', action: 'close', class: 'btn-secondary' },
        { text: 'Delete', action: 'delete', class: 'btn-danger' }
      ]
    );

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'delete') {
        try {
          const response = await api.deleteArticle(id);
          if (response.success) {
            window.adminApp.closeModal(modal);
            window.adminApp.showSuccess('Article deleted successfully');
            this.loadArticles(this.currentPage);
          }
        } catch (error) {
          console.error('Error deleting article:', error);
          window.adminApp.showError(error.message || 'Failed to delete article');
        }
      }
    });
  }
}

// Initialize articles manager
window.articlesManager = new ArticlesManager();

// Load categories when articles manager is initialized
window.articlesManager.loadCategories();
