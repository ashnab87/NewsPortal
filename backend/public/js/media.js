// ===== MEDIA MANAGER =====

class MediaManager {
  constructor() {
    this.media = [];
    this.currentPage = 1;
    this.totalPages = 1;
    this.bindEvents();
  }

  bindEvents() {
    const uploadMediaBtn = document.getElementById('uploadMediaBtn');
    if (uploadMediaBtn) {
      uploadMediaBtn.addEventListener('click', () => this.showUploadModal());
    }
  }

  async loadMedia(page = 1) {
    try {
      this.currentPage = page;
      
      const params = {
        page,
        limit: 20
      };

      const response = await api.getMedia(params);
      
      if (response.success) {
        this.media = response.data;
        this.totalPages = response.pagination.pages;
        this.updateMediaGrid();
      }
    } catch (error) {
      console.error('Error loading media:', error);
      window.adminApp.showError('Failed to load media');
    }
  }

  updateMediaGrid() {
    const container = document.getElementById('mediaGrid');
    if (!container) return;

    if (this.media.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-images"></i>
          <p>No media files found</p>
        </div>
      `;
      return;
    }

    const mediaHTML = this.media.map(item => this.createMediaItem(item)).join('');
    container.innerHTML = mediaHTML;
  }

  createMediaItem(item) {
    const isImage = item.mime_type.startsWith('image/');
    const fileSize = this.formatFileSize(item.size);
    const uploadDate = new Date(item.created_at).toLocaleDateString();

    return `
      <div class="media-item" data-id="${item.id}">
        <div class="media-preview">
          ${isImage ? 
            `<img src="/uploads/${item.filename}" alt="${item.alt_text || item.original_name}" loading="lazy">` :
            `<div class="file-icon"><i class="fas fa-file"></i></div>`
          }
        </div>
        <div class="media-info">
          <div class="media-name" title="${item.original_name}">
            ${window.adminApp.truncateText(item.original_name, 20)}
          </div>
          <div class="media-meta">
            <span class="file-size">${fileSize}</span>
            <span class="upload-date">${uploadDate}</span>
          </div>
          <div class="media-actions">
            <button class="btn btn-sm btn-secondary" onclick="mediaManager.editMedia(${item.id})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-info" onclick="mediaManager.copyUrl('${item.filename}')">
              <i class="fas fa-copy"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="mediaManager.deleteMedia(${item.id})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  showUploadModal() {
    // Create a custom large modal
    this.createLargeUploadModal();
  }

  createLargeUploadModal() {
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
            <h2>Upload Media</h2>
            <button class="large-modal-close">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="large-modal-body">
            <form id="uploadForm" enctype="multipart/form-data">
              <div class="large-form-grid">
                <div class="large-form-left">
                  <div class="large-form-group">
                    <label for="mediaFile">Select Media File *</label>
                    <input type="file" id="mediaFile" name="file" accept="image/*,video/*" required>
                    <small>Supported formats: JPG, PNG, GIF, WebP, MP4, WebM (Max: 10MB)</small>
                  </div>

                  <div class="large-form-group">
                    <label for="altText">Alt Text / Description</label>
                    <textarea id="altText" name="alt_text"
                              placeholder="Describe this media for accessibility and SEO purposes. Be detailed and descriptive..."></textarea>
                  </div>

                  <div class="large-form-group">
                    <label for="caption">Media Caption</label>
                    <textarea id="caption" name="caption"
                              placeholder="Write a caption that will be displayed with this media..."></textarea>
                  </div>
                </div>

                <div class="large-form-right">
                  <div class="large-form-group">
                    <label>Media Preview</label>
                    <div class="upload-preview" id="uploadPreview" style="display: none; text-align: center;">
                      <img id="previewImage" src="" alt="Preview" style="max-width: 100%; max-height: 300px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                      <video id="previewVideo" controls style="max-width: 100%; max-height: 300px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); display: none;"></video>
                    </div>
                    <div class="upload-placeholder" id="uploadPlaceholder" style="text-align: center; padding: 3rem; border: 2px dashed var(--gray-300); border-radius: 12px; color: var(--gray-500);">
                      <i class="fas fa-cloud-upload-alt" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
                      <p>Select a file to see preview</p>
                    </div>
                  </div>

                  <div class="large-form-group">
                    <label for="mediaCategory">Media Category</label>
                    <select id="mediaCategory" name="category">
                      <option value="">Select Category</option>
                      <option value="articles">Article Images</option>
                      <option value="featured">Featured Images</option>
                      <option value="banners">Banners</option>
                      <option value="logos">Logos</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div class="large-form-group">
                    <label>Upload Progress</label>
                    <div class="upload-progress" id="uploadProgress" style="display: none;">
                      <div class="progress-bar" style="width: 0%; height: 8px; background: var(--primary); border-radius: 4px; transition: width 0.3s ease;"></div>
                      <span class="progress-text" style="font-size: 0.875rem; color: var(--gray-600); margin-top: 0.5rem; display: block;">0%</span>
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
            <button type="button" class="large-btn large-btn-primary large-modal-upload">
              Upload Media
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
    const uploadBtn = modal.querySelector('.large-modal-upload');
    const fileInput = modal.querySelector('#mediaFile');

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

    // File preview
    fileInput.addEventListener('change', (e) => {
      this.handleFilePreview(e.target.files[0]);
    });

    // Upload media event
    uploadBtn.addEventListener('click', () => {
      this.handleLargeUpload();
    });
  }

  handleFilePreview(file) {
    if (!file) return;

    const preview = document.querySelector('#uploadPreview');
    const placeholder = document.querySelector('#uploadPlaceholder');
    const previewImage = document.querySelector('#previewImage');
    const previewVideo = document.querySelector('#previewVideo');

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        previewImage.src = e.target.result;
        previewImage.style.display = 'block';
        previewVideo.style.display = 'none';
        preview.style.display = 'block';
        placeholder.style.display = 'none';
      };
      reader.readAsDataURL(file);
    } else if (file.type.startsWith('video/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        previewVideo.src = e.target.result;
        previewVideo.style.display = 'block';
        previewImage.style.display = 'none';
        preview.style.display = 'block';
        placeholder.style.display = 'none';
      };
      reader.readAsDataURL(file);
    }
  }

  async handleLargeUpload() {
    try {
      const form = document.querySelector('#uploadForm');
      const formData = new FormData(form);
      const progressDiv = document.querySelector('#uploadProgress');
      const progressBar = progressDiv.querySelector('.progress-bar');
      const progressText = progressDiv.querySelector('.progress-text');

      // Validate file
      const fileInput = form.querySelector('#mediaFile');
      if (!fileInput.files[0]) {
        window.adminApp.showError('Please select a file to upload');
        return;
      }

      progressDiv.style.display = 'block';
      progressText.textContent = 'Uploading...';

      const response = await api.uploadMedia(formData, (progress) => {
        progressBar.style.width = progress + '%';
        progressText.textContent = progress + '%';
      });

      if (response.success) {
        document.querySelector('.large-modal-overlay').remove();
        window.adminApp.showSuccess('Media uploaded successfully');
        this.loadMedia(this.currentPage);
      } else {
        window.adminApp.showError(response.message || 'Failed to upload media');
      }
    } catch (error) {
      console.error('Error uploading media:', error);
      window.adminApp.showError(error.message || 'Failed to upload media');
    }
  }

  async uploadFile(modal) {
    const form = modal.querySelector('#uploadForm');
    const formData = new FormData(form);
    const progressDiv = modal.querySelector('#uploadProgress');
    const progressFill = modal.querySelector('.progress-fill');
    const progressText = modal.querySelector('.progress-text');

    // Show progress
    progressDiv.style.display = 'block';
    
    try {
      const response = await api.uploadMedia(formData);
      
      if (response.success) {
        window.adminApp.closeModal(modal);
        window.adminApp.showSuccess('File uploaded successfully');
        this.loadMedia(this.currentPage);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      window.adminApp.showError(error.message || 'Failed to upload file');
    } finally {
      progressDiv.style.display = 'none';
    }
  }

  editMedia(id) {
    const item = this.media.find(m => m.id === id);
    if (!item) return;

    const content = `
      <form id="editMediaForm">
        <div class="media-preview-large">
          ${item.mime_type.startsWith('image/') ? 
            `<img src="/uploads/${item.filename}" alt="${item.alt_text || item.original_name}">` :
            `<div class="file-icon-large"><i class="fas fa-file"></i></div>`
          }
        </div>
        
        <div class="form-group">
          <label>File Name</label>
          <div class="form-control-static">${item.original_name}</div>
        </div>
        
        <div class="form-group">
          <label>File Size</label>
          <div class="form-control-static">${this.formatFileSize(item.size)}</div>
        </div>
        
        <div class="form-group">
          <label>URL</label>
          <div class="form-control-static">
            <code>/uploads/${item.filename}</code>
            <button type="button" class="btn btn-sm btn-secondary" onclick="mediaManager.copyUrl('${item.filename}')">
              <i class="fas fa-copy"></i>
            </button>
          </div>
        </div>
        
        <div class="form-group">
          <label for="editAltText">Alt Text</label>
          <input type="text" id="editAltText" name="alt_text" value="${item.alt_text || ''}" class="form-control">
        </div>
        
        <div class="form-group">
          <label for="editCaption">Caption</label>
          <textarea id="editCaption" name="caption" rows="2" class="form-control">${item.caption || ''}</textarea>
        </div>
      </form>
    `;

    const actions = [
      { text: 'Cancel', action: 'close', class: 'btn-secondary' },
      { text: 'Update', action: 'update', class: 'btn-primary' }
    ];

    const modal = window.adminApp.showModal('Edit Media', content, actions);

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'update') {
        await this.updateMedia(modal, id);
      }
    });
  }

  async updateMedia(modal, id) {
    const form = modal.querySelector('#editMediaForm');
    const formData = new FormData(form);
    
    const updateData = {
      alt_text: formData.get('alt_text'),
      caption: formData.get('caption')
    };

    try {
      const response = await api.updateMedia(id, updateData);
      
      if (response.success) {
        window.adminApp.closeModal(modal);
        window.adminApp.showSuccess('Media updated successfully');
        this.loadMedia(this.currentPage);
      }
    } catch (error) {
      console.error('Error updating media:', error);
      window.adminApp.showError(error.message || 'Failed to update media');
    }
  }

  copyUrl(filename) {
    const url = `/uploads/${filename}`;
    navigator.clipboard.writeText(url).then(() => {
      window.adminApp.showSuccess('URL copied to clipboard');
    }).catch(() => {
      window.adminApp.showError('Failed to copy URL');
    });
  }

  async deleteMedia(id) {
    const item = this.media.find(m => m.id === id);
    if (!item) return;

    const modal = window.adminApp.showModal(
      'Delete Media',
      `<p>Are you sure you want to delete "<strong>${item.original_name}</strong>"?</p>
       <p class="text-danger">This action cannot be undone and may break existing content that uses this file.</p>`,
      [
        { text: 'Cancel', action: 'close', class: 'btn-secondary' },
        { text: 'Delete', action: 'delete', class: 'btn-danger' }
      ]
    );

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'delete') {
        try {
          const response = await api.deleteMedia(id);
          if (response.success) {
            window.adminApp.closeModal(modal);
            window.adminApp.showSuccess('Media deleted successfully');
            this.loadMedia(this.currentPage);
          }
        } catch (error) {
          console.error('Error deleting media:', error);
          window.adminApp.showError(error.message || 'Failed to delete media');
        }
      }
    });
  }
}

// Initialize media manager
window.mediaManager = new MediaManager();
