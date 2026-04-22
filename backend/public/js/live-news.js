class LiveNewsManager {
  constructor() {
    this.liveNews = [];
    this.bindEvents();
  }

  bindEvents() {
    const newLiveNewsBtn = document.getElementById('newLiveNewsBtn');
    console.log('🔍 Looking for newLiveNewsBtn:', newLiveNewsBtn);
    if (newLiveNewsBtn) {
      newLiveNewsBtn.addEventListener('click', () => {
        console.log('🎯 New Live News button clicked!');
        this.showLiveNewsModal();
      });
      console.log('✅ New Live News button event listener added');
    } else {
      console.error('❌ New Live News button not found!');
    }
  }

  async loadLiveNews() {
    try {
      const response = await fetch('/api/live-news');
      const data = await response.json();
      
      if (data.success) {
        this.liveNews = data.data;
        this.renderLiveNewsTable();
      } else {
        console.error('Failed to load live news:', data.message);
        this.showError('Failed to load live news');
      }
    } catch (error) {
      console.error('Error loading live news:', error);
      this.showError('Failed to load live news');
    }
  }

  renderLiveNewsTable() {
    const tableContainer = document.getElementById('liveNewsTable');
    if (!tableContainer) return;

    if (this.liveNews.length === 0) {
      tableContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <i class="fas fa-broadcast-tower"></i>
          </div>
          <h3>No Live News</h3>
          <p>Start by creating your first live news item</p>
          <button class="btn btn-primary" onclick="liveNewsManager.showLiveNewsModal()">
            <i class="fas fa-plus"></i>
            Create Live News
          </button>
        </div>
      `;
      return;
    }

    const tableHTML = `
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Content</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${this.liveNews.map(item => `
              <tr>
                <td>
                  <div class="item-title">${item.title}</div>
                </td>
                <td>
                  <div class="item-content">${item.content.substring(0, 100)}${item.content.length > 100 ? '...' : ''}</div>
                </td>
                <td>
                  <span class="priority-badge priority-${item.priority >= 80 ? 'high' : item.priority >= 50 ? 'medium' : 'low'}">
                    ${item.priority}
                  </span>
                </td>
                <td>
                  <span class="status-badge ${item.is_active ? 'status-active' : 'status-inactive'}">
                    ${item.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>${new Date(item.created_at).toLocaleDateString()}</td>
                <td>
                  <div class="action-buttons">
                    <button class="btn btn-sm btn-secondary" onclick="liveNewsManager.showLiveNewsModal(${JSON.stringify(item).replace(/"/g, '&quot;')})">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="liveNewsManager.deleteLiveNews(${item.id})">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    tableContainer.innerHTML = tableHTML;
  }

  showLiveNewsModal(liveNews = null) {
    const isEdit = !!liveNews;
    const title = isEdit ? 'Edit Live News' : 'New Live News';

    // Create a custom large modal
    this.createLargeLiveNewsModal(title, liveNews, isEdit);
  }

  createLargeLiveNewsModal(title, liveNews, isEdit) {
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
            <form id="liveNewsForm">
              <div class="large-form-grid">
                <div class="large-form-left">
                  <div class="large-form-group">
                    <label for="liveNewsTitle">Live News Title *</label>
                    <input type="text" id="liveNewsTitle" name="title" required
                           value="${liveNews?.title || ''}"
                           placeholder="Enter breaking news headline...">
                  </div>

                  <div class="large-form-group">
                    <label for="liveNewsContent">Live News Content *</label>
                    <textarea id="liveNewsContent" name="content" required
                              placeholder="Write the full live news content. This will be displayed in the breaking news ticker and live news section...">${liveNews?.content || ''}</textarea>
                  </div>
                </div>

                <div class="large-form-right">
                  <div class="large-form-group">
                    <label for="liveNewsLink">Related Article URL</label>
                    <input type="url" id="liveNewsLink" name="link"
                           value="${liveNews?.link || ''}"
                           placeholder="https://example.com/full-article (optional)">
                    <small>Link to the full article if this live news has more details</small>
                  </div>

                  <div class="large-form-group">
                    <label for="liveNewsPriority">News Priority</label>
                    <select id="liveNewsPriority" name="priority">
                      <option value="0" ${liveNews?.priority === 0 ? 'selected' : ''}>Low Priority (0)</option>
                      <option value="25" ${liveNews?.priority === 25 ? 'selected' : ''}>Normal Priority (25)</option>
                      <option value="50" ${liveNews?.priority === 50 ? 'selected' : ''}>Medium Priority (50)</option>
                      <option value="75" ${liveNews?.priority === 75 ? 'selected' : ''}>High Priority (75)</option>
                      <option value="100" ${liveNews?.priority === 100 ? 'selected' : ''}>Critical Breaking News (100)</option>
                    </select>
                    <small>Higher priority news appear first in the ticker</small>
                  </div>

                  <div class="large-form-group">
                    <label>Live News Options</label>
                    <div class="large-checkbox-group">
                      <label class="large-checkbox-label">
                        <input type="checkbox" name="is_active" ${liveNews?.is_active !== false ? 'checked' : ''}>
                        <span>Active (Visible on Website)</span>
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
            <button type="button" class="large-btn large-btn-primary large-modal-save" data-live-news='${liveNews ? JSON.stringify(liveNews) : 'null'}'>
              ${isEdit ? 'Update Live News' : 'Create Live News'}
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

    // Save live news event
    saveBtn.addEventListener('click', () => {
      const liveNewsData = saveBtn.getAttribute('data-live-news');
      const existingLiveNews = liveNewsData && liveNewsData !== 'null' ? JSON.parse(liveNewsData) : null;
      this.saveLargeLiveNewsModal(existingLiveNews);
    });
  }

  async saveLargeLiveNewsModal(existingLiveNews = null) {
    try {
      const form = document.querySelector('#liveNewsForm');
      const formData = new FormData(form);

      const liveNewsData = {
        title: formData.get('title')?.trim() || '',
        content: formData.get('content')?.trim() || '',
        link: formData.get('link')?.trim() || '',
        priority: parseInt(formData.get('priority')) || 25,
        is_active: formData.has('is_active')
      };

      // Validate required fields
      if (!liveNewsData.title) {
        window.adminApp.showError('Title is required');
        return;
      }
      if (!liveNewsData.content) {
        window.adminApp.showError('Content is required');
        return;
      }

      console.log('📡 Saving live news data:', liveNewsData);

      let response;
      if (existingLiveNews) {
        response = await api.updateLiveNews(existingLiveNews.id, liveNewsData);
      } else {
        response = await api.createLiveNews(liveNewsData);
      }

      if (response.success) {
        document.querySelector('.large-modal-overlay').remove();
        window.adminApp.showSuccess(
          existingLiveNews ? 'Live news updated successfully' : 'Live news created successfully'
        );
        this.loadLiveNews();
      } else {
        window.adminApp.showError(response.message || 'Failed to save live news');
      }
    } catch (error) {
      console.error('Error saving live news:', error);
      window.adminApp.showError(error.message || 'Failed to save live news');
    }
  }

  async saveLiveNews(modal, existingLiveNews = null) {
    try {
      const form = modal.querySelector('#liveNewsForm');
      const formData = new FormData(form);

      const liveNewsData = {
        title: formData.get('title'),
        content: formData.get('content'),
        link: formData.get('link') || null,
        priority: parseInt(formData.get('priority')) || 0,
        is_active: formData.has('is_active')
      };

      // Validation
      if (!liveNewsData.title.trim()) {
        this.showError('Title is required');
        return;
      }

      if (!liveNewsData.content.trim()) {
        this.showError('Content is required');
        return;
      }

      const url = existingLiveNews ? `/api/live-news/${existingLiveNews.id}` : '/api/live-news';
      const method = existingLiveNews ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(liveNewsData)
      });

      const result = await response.json();

      if (result.success) {
        this.showSuccess(existingLiveNews ? 'Live news updated successfully' : 'Live news created successfully');
        window.adminApp.closeModal(modal);
        await this.loadLiveNews();
      } else {
        this.showError(result.message || 'Failed to save live news');
      }
    } catch (error) {
      console.error('Error saving live news:', error);
      this.showError('Failed to save live news');
    }
  }

  async deleteLiveNews(id) {
    if (!confirm('Are you sure you want to delete this live news item?')) {
      return;
    }

    try {
      const response = await fetch(`/api/live-news/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const result = await response.json();

      if (result.success) {
        this.showSuccess('Live news deleted successfully');
        await this.loadLiveNews();
      } else {
        this.showError(result.message || 'Failed to delete live news');
      }
    } catch (error) {
      console.error('Error deleting live news:', error);
      this.showError('Failed to delete live news');
    }
  }

  showSuccess(message) {
    // You can implement a toast notification system here
    alert(message);
  }

  showError(message) {
    // You can implement a toast notification system here
    alert('Error: ' + message);
  }
}

// Initialize live news manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.liveNewsManager = new LiveNewsManager();
  console.log('✅ Live News Manager initialized');
});
