// ===== USERS MANAGER =====

class UsersManager {
  constructor() {
    this.users = [];
    this.currentPage = 1;
    this.totalPages = 1;
    this.bindEvents();
  }

  bindEvents() {
    const newUserBtn = document.getElementById('newUserBtn');
    if (newUserBtn) {
      newUserBtn.addEventListener('click', () => this.showUserModal());
    }
  }

  async loadUsers(page = 1) {
    try {
      this.currentPage = page;
      
      const params = {
        page,
        limit: 20
      };

      const response = await api.getUsers(params);
      
      if (response.success) {
        this.users = response.data;
        this.totalPages = response.pagination.pages;
        this.updateUsersTable();
      }
    } catch (error) {
      console.error('Error loading users:', error);
      window.adminApp.showError('Failed to load users');
    }
  }

  updateUsersTable() {
    const container = document.getElementById('usersTable');
    if (!container) return;

    if (this.users.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-users"></i>
          <p>No users found</p>
        </div>
      `;
      return;
    }

    const tableHTML = `
      <table class="data-table-content">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Last Login</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${this.users.map(user => this.createUserRow(user)).join('')}
        </tbody>
      </table>
    `;

    container.innerHTML = tableHTML;
  }

  createUserRow(user) {
    const statusClass = user.is_active ? 'success' : 'secondary';
    const statusText = user.is_active ? 'Active' : 'Inactive';
    
    const roleClass = {
      'admin': 'danger',
      'editor': 'warning',
      'author': 'info',
      'user': 'secondary'
    }[user.role] || 'secondary';

    const lastLogin = user.last_login 
      ? new Date(user.last_login).toLocaleDateString()
      : 'Never';

    return `
      <tr>
        <td>
          <div class="user-info">
            <img src="${user.avatar || 'https://via.placeholder.com/32'}" 
                 alt="${user.name}" class="user-avatar-small">
            <div>
              <div class="user-name">${user.name}</div>
              <div class="user-bio">${window.adminApp.truncateText(user.bio || '', 30)}</div>
            </div>
          </div>
        </td>
        <td>${user.email}</td>
        <td>
          <span class="role-badge role-${roleClass}">
            ${user.role}
          </span>
        </td>
        <td>
          <span class="status-badge status-${statusClass}">
            ${statusText}
          </span>
        </td>
        <td>${lastLogin}</td>
        <td>${new Date(user.created_at).toLocaleDateString()}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-sm btn-secondary" onclick="usersManager.editUser(${user.id})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="usersManager.deleteUser(${user.id})"
                    ${user.id === window.authManager.getCurrentUser()?.id ? 'disabled title="Cannot delete your own account"' : ''}>
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  showUserModal(user = null) {
    const isEdit = !!user;
    const title = isEdit ? 'Edit User' : 'New User';
    
    const content = `
      <form id="userForm">
        <div class="form-group">
          <label for="userName">Name *</label>
          <input type="text" id="userName" name="name" required 
                 value="${user?.name || ''}" class="form-control">
        </div>
        
        <div class="form-group">
          <label for="userEmail">Email *</label>
          <input type="email" id="userEmail" name="email" required 
                 value="${user?.email || ''}" class="form-control">
        </div>
        
        ${!isEdit ? `
          <div class="form-group">
            <label for="userPassword">Password *</label>
            <input type="password" id="userPassword" name="password" required 
                   minlength="6" class="form-control">
          </div>
        ` : `
          <div class="form-group">
            <label for="userPassword">New Password (leave blank to keep current)</label>
            <input type="password" id="userPassword" name="password" 
                   minlength="6" class="form-control">
          </div>
        `}
        
        <div class="form-row">
          <div class="form-group">
            <label for="userRole">Role</label>
            <select id="userRole" name="role" class="form-control">
              <option value="user" ${user?.role === 'user' ? 'selected' : ''}>User</option>
              <option value="author" ${user?.role === 'author' ? 'selected' : ''}>Author</option>
              <option value="editor" ${user?.role === 'editor' ? 'selected' : ''}>Editor</option>
              <option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Admin</option>
            </select>
          </div>
          
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" name="is_active" ${user?.is_active !== false ? 'checked' : ''}>
              Active
            </label>
          </div>
        </div>
        
        <div class="form-group">
          <label for="userAvatar">Avatar URL</label>
          <input type="url" id="userAvatar" name="avatar" 
                 value="${user?.avatar || ''}" class="form-control">
        </div>
        
        <div class="form-group">
          <label for="userBio">Bio</label>
          <textarea id="userBio" name="bio" rows="3" class="form-control">${user?.bio || ''}</textarea>
        </div>
      </form>
    `;

    const actions = [
      { text: 'Cancel', action: 'close', class: 'btn-secondary' },
      { text: isEdit ? 'Update' : 'Create', action: 'save', class: 'btn-primary' }
    ];

    const modal = window.adminApp.showModal(title, content, actions);

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'save') {
        await this.saveUser(modal, user);
      }
    });
  }

  async saveUser(modal, existingUser = null) {
    const form = modal.querySelector('#userForm');
    const formData = new FormData(form);
    
    const userData = {
      name: formData.get('name'),
      email: formData.get('email'),
      role: formData.get('role'),
      avatar: formData.get('avatar'),
      bio: formData.get('bio'),
      is_active: formData.has('is_active')
    };

    // Only include password if provided
    const password = formData.get('password');
    if (password) {
      userData.password = password;
    }

    try {
      let response;
      if (existingUser) {
        response = await api.updateUser(existingUser.id, userData);
      } else {
        response = await api.createUser(userData);
      }

      if (response.success) {
        window.adminApp.closeModal(modal);
        window.adminApp.showSuccess(
          existingUser ? 'User updated successfully' : 'User created successfully'
        );
        this.loadUsers(this.currentPage);
      }
    } catch (error) {
      console.error('Error saving user:', error);
      window.adminApp.showError(error.message || 'Failed to save user');
    }
  }

  async editUser(id) {
    const user = this.users.find(u => u.id === id);
    if (user) {
      this.showUserModal(user);
    }
  }

  async deleteUser(id) {
    const user = this.users.find(u => u.id === id);
    if (!user) return;

    // Prevent deleting own account
    if (id === window.authManager.getCurrentUser()?.id) {
      window.adminApp.showError('You cannot delete your own account');
      return;
    }

    const modal = window.adminApp.showModal(
      'Delete User',
      `<p>Are you sure you want to delete "<strong>${user.name}</strong>"?</p>
       <p class="text-danger">This action cannot be undone. All content created by this user will remain but will be orphaned.</p>`,
      [
        { text: 'Cancel', action: 'close', class: 'btn-secondary' },
        { text: 'Delete', action: 'delete', class: 'btn-danger' }
      ]
    );

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'delete') {
        try {
          const response = await api.deleteUser(id);
          if (response.success) {
            window.adminApp.closeModal(modal);
            window.adminApp.showSuccess('User deleted successfully');
            this.loadUsers(this.currentPage);
          }
        } catch (error) {
          console.error('Error deleting user:', error);
          window.adminApp.showError(error.message || 'Failed to delete user');
        }
      }
    });
  }
}

// Initialize users manager
window.usersManager = new UsersManager();
