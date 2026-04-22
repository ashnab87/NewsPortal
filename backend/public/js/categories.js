// ===== CATEGORIES MANAGER =====

class CategoriesManager {
  constructor() {
    this.categories = [];
    this.bindEvents();
  }

  bindEvents() {
    const newCategoryBtn = document.getElementById('newCategoryBtn');
    if (newCategoryBtn) {
      newCategoryBtn.addEventListener('click', () => this.showCategoryModal());
    }
  }

  async loadCategories() {
    try {
      const response = await api.getCategories({ active_only: 'false' });
      if (response.success) {
        this.categories = response.data;
        this.updateCategoriesTable();
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      window.adminApp.showError('Failed to load categories');
    }
  }

  updateCategoriesTable() {
    const container = document.getElementById('categoriesTable');
    if (!container) return;

    if (this.categories.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-tags"></i>
          <p>No categories found</p>
        </div>
      `;
      return;
    }

    const tableHTML = `
      <table class="data-table-content">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Articles</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${this.categories.map(category => this.createCategoryRow(category)).join('')}
        </tbody>
      </table>
    `;

    container.innerHTML = tableHTML;
  }

  createCategoryRow(category) {
    const statusClass = category.is_active ? 'success' : 'secondary';
    const statusText = category.is_active ? 'Active' : 'Inactive';

    return `
      <tr>
        <td>
          <div class="category-info">
            <span class="category-color" style="background-color: ${category.color}"></span>
            <div>
              <div class="category-name">${category.name}</div>
              <div class="category-slug">/${category.slug}</div>
            </div>
          </div>
        </td>
        <td>${window.adminApp.truncateText(category.description || 'No description', 60)}</td>
        <td>${window.adminApp.formatNumber(category.article_count || 0)}</td>
        <td>
          <span class="status-badge status-${statusClass}">
            ${statusText}
          </span>
        </td>
        <td>${new Date(category.created_at).toLocaleDateString()}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-sm btn-secondary" onclick="categoriesManager.editCategory(${category.id})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="categoriesManager.deleteCategory(${category.id})" 
                    ${category.article_count > 0 ? 'disabled title="Cannot delete category with articles"' : ''}>
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  showCategoryModal(category = null) {
    const isEdit = !!category;
    const title = isEdit ? 'Edit Category' : 'New Category';

    // Create a custom large modal
    this.createLargeCategoryModal(title, category, isEdit);
  }

  createLargeCategoryModal(title, category, isEdit) {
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
            <form id="categoryForm">
              <div class="large-form-grid">
                <div class="large-form-left">
                  <div class="large-form-group">
                    <label for="categoryName">Category Name *</label>
                    <input type="text" id="categoryName" name="name" required
                           value="${category?.name || ''}"
                           placeholder="Enter category name (e.g., Sports, Politics, Technology)">
                  </div>

                  <div class="large-form-group">
                    <label for="categoryDescription">Category Description</label>
                    <textarea id="categoryDescription" name="description"
                              placeholder="Write a detailed description of this category and what type of articles it will contain...">${category?.description || ''}</textarea>
                  </div>
                </div>

                <div class="large-form-right">
                  <div class="large-form-group">
                    <label for="categoryColor">Category Color</label>
                    <input type="color" id="categoryColor" name="color"
                           value="${category?.color || '#3B82F6'}">
                    <small>This color will be used for category badges and highlights</small>
                  </div>

                  <div class="large-form-group">
                    <label for="categoryIcon">Category Icon</label>
                    <input type="text" id="categoryIcon" name="icon"
                           value="${category?.icon || 'fas fa-folder'}"
                           placeholder="e.g., fas fa-newspaper, fas fa-futbol">
                    <small>FontAwesome icon class for this category</small>
                  </div>

                  <div class="large-form-group">
                    <label>Category Status</label>
                    <div class="large-checkbox-group">
                      <label class="large-checkbox-label">
                        <input type="checkbox" name="is_active" ${category?.is_active !== false ? 'checked' : ''}>
                        <span>Active Category</span>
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
            <button type="button" class="large-btn large-btn-primary large-modal-save" data-category='${category ? JSON.stringify(category) : 'null'}'>
              ${isEdit ? 'Update Category' : 'Create Category'}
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

    // Save category event
    saveBtn.addEventListener('click', () => {
      const categoryData = saveBtn.getAttribute('data-category');
      const existingCategory = categoryData && categoryData !== 'null' ? JSON.parse(categoryData) : null;
      this.saveLargeCategoryModal(existingCategory);
    });
  }

  async saveLargeCategoryModal(existingCategory = null) {
    try {
      const form = document.querySelector('#categoryForm');
      const formData = new FormData(form);

      const categoryData = {
        name: formData.get('name')?.trim() || '',
        description: formData.get('description')?.trim() || '',
        color: formData.get('color') || '#3B82F6',
        icon: formData.get('icon')?.trim() || 'fas fa-folder',
        is_active: formData.has('is_active')
      };

      // Validate required fields
      if (!categoryData.name) {
        window.adminApp.showError('Category name is required');
        return;
      }

      console.log('📂 Saving category data:', categoryData);

      let response;
      if (existingCategory) {
        response = await api.updateCategory(existingCategory.id, categoryData);
      } else {
        response = await api.createCategory(categoryData);
      }

      if (response.success) {
        document.querySelector('.large-modal-overlay').remove();
        window.adminApp.showSuccess(
          existingCategory ? 'Category updated successfully' : 'Category created successfully'
        );
        this.loadCategories();
      } else {
        window.adminApp.showError(response.message || 'Failed to save category');
      }
    } catch (error) {
      console.error('Error saving category:', error);
      window.adminApp.showError(error.message || 'Failed to save category');
    }
  }

  async saveCategory(modal, existingCategory = null) {
    const form = modal.querySelector('#categoryForm');
    const formData = new FormData(form);
    
    const categoryData = {
      name: formData.get('name'),
      description: formData.get('description'),
      color: formData.get('color'),
      icon: formData.get('icon'),
      is_active: formData.has('is_active')
    };

    try {
      let response;
      if (existingCategory) {
        response = await api.updateCategory(existingCategory.id, categoryData);
      } else {
        response = await api.createCategory(categoryData);
      }

      if (response.success) {
        window.adminApp.closeModal(modal);
        window.adminApp.showSuccess(
          existingCategory ? 'Category updated successfully' : 'Category created successfully'
        );
        this.loadCategories();
      }
    } catch (error) {
      console.error('Error saving category:', error);
      window.adminApp.showError(error.message || 'Failed to save category');
    }
  }

  async editCategory(id) {
    const category = this.categories.find(c => c.id === id);
    if (category) {
      this.showCategoryModal(category);
    }
  }

  async deleteCategory(id) {
    const category = this.categories.find(c => c.id === id);
    if (!category) return;

    if (category.article_count > 0) {
      window.adminApp.showError('Cannot delete category with existing articles');
      return;
    }

    const modal = window.adminApp.showModal(
      'Delete Category',
      `<p>Are you sure you want to delete "<strong>${category.name}</strong>"?</p>
       <p class="text-danger">This action cannot be undone.</p>`,
      [
        { text: 'Cancel', action: 'close', class: 'btn-secondary' },
        { text: 'Delete', action: 'delete', class: 'btn-danger' }
      ]
    );

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'delete') {
        try {
          const response = await api.deleteCategory(id);
          if (response.success) {
            window.adminApp.closeModal(modal);
            window.adminApp.showSuccess('Category deleted successfully');
            this.loadCategories();
          }
        } catch (error) {
          console.error('Error deleting category:', error);
          window.adminApp.showError(error.message || 'Failed to delete category');
        }
      }
    });
  }
}

// Initialize categories manager
window.categoriesManager = new CategoriesManager();
