// ===== COMMENTS MANAGER =====

class CommentsManager {
  constructor() {
    this.comments = [];
    this.currentPage = 1;
    this.totalPages = 1;
    this.filters = {
      approved: '',
      article_id: ''
    };
  }

  async loadComments(page = 1) {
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

      const response = await api.getComments(params);
      
      if (response.success) {
        this.comments = response.data;
        this.totalPages = response.pagination.pages;
        this.updateCommentsTable();
      }
    } catch (error) {
      console.error('Error loading comments:', error);
      window.adminApp.showError('Failed to load comments');
    }
  }

  updateCommentsTable() {
    const container = document.getElementById('commentsTable');
    if (!container) return;

    if (this.comments.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-comments"></i>
          <p>No comments found</p>
        </div>
      `;
      return;
    }

    const tableHTML = `
      <table class="data-table-content">
        <thead>
          <tr>
            <th>Author</th>
            <th>Article</th>
            <th>Comment</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${this.comments.map(comment => this.createCommentRow(comment)).join('')}
        </tbody>
      </table>
    `;

    container.innerHTML = tableHTML;
  }

  createCommentRow(comment) {
    const statusClass = comment.is_approved ? 'success' : 'warning';
    const statusText = comment.is_approved ? 'Approved' : 'Pending';

    return `
      <tr>
        <td>
          <div class="comment-author">
            <div class="author-name">${comment.author_name}</div>
            <div class="author-email">${comment.author_email || ''}</div>
          </div>
        </td>
        <td>
          <div class="article-link">
            ${window.adminApp.truncateText(comment.article_title || 'Unknown Article', 40)}
          </div>
        </td>
        <td>
          <div class="comment-content">
            ${window.adminApp.truncateText(comment.content, 80)}
          </div>
        </td>
        <td>
          <span class="status-badge status-${statusClass}">
            ${statusText}
          </span>
        </td>
        <td>${new Date(comment.created_at).toLocaleDateString()}</td>
        <td>
          <div class="action-buttons">
            ${!comment.is_approved ? `
              <button class="btn btn-sm btn-success" onclick="commentsManager.approveComment(${comment.id}, true)">
                <i class="fas fa-check"></i>
              </button>
            ` : `
              <button class="btn btn-sm btn-warning" onclick="commentsManager.approveComment(${comment.id}, false)">
                <i class="fas fa-times"></i>
              </button>
            `}
            <button class="btn btn-sm btn-info" onclick="commentsManager.viewComment(${comment.id})">
              <i class="fas fa-eye"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="commentsManager.deleteComment(${comment.id})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  async approveComment(id, approved) {
    try {
      const response = await api.approveComment(id, approved);
      if (response.success) {
        window.adminApp.showSuccess(
          approved ? 'Comment approved successfully' : 'Comment rejected successfully'
        );
        this.loadComments(this.currentPage);
      }
    } catch (error) {
      console.error('Error updating comment:', error);
      window.adminApp.showError(error.message || 'Failed to update comment');
    }
  }

  viewComment(id) {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) return;

    const content = `
      <div class="comment-details">
        <div class="detail-group">
          <label>Author:</label>
          <div>${comment.author_name}</div>
        </div>
        
        <div class="detail-group">
          <label>Email:</label>
          <div>${comment.author_email || 'Not provided'}</div>
        </div>
        
        <div class="detail-group">
          <label>Article:</label>
          <div>${comment.article_title || 'Unknown Article'}</div>
        </div>
        
        <div class="detail-group">
          <label>Date:</label>
          <div>${window.adminApp.formatDate(comment.created_at)}</div>
        </div>
        
        <div class="detail-group">
          <label>Status:</label>
          <div>
            <span class="status-badge status-${comment.is_approved ? 'success' : 'warning'}">
              ${comment.is_approved ? 'Approved' : 'Pending'}
            </span>
          </div>
        </div>
        
        <div class="detail-group">
          <label>Comment:</label>
          <div class="comment-text">${comment.content}</div>
        </div>
      </div>
    `;

    const actions = [
      { text: 'Close', action: 'close', class: 'btn-secondary' }
    ];

    if (!comment.is_approved) {
      actions.unshift({ text: 'Approve', action: 'approve', class: 'btn-success' });
    } else {
      actions.unshift({ text: 'Reject', action: 'reject', class: 'btn-warning' });
    }

    const modal = window.adminApp.showModal('Comment Details', content, actions);

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'approve') {
        await this.approveComment(id, true);
        window.adminApp.closeModal(modal);
      } else if (e.detail.action === 'reject') {
        await this.approveComment(id, false);
        window.adminApp.closeModal(modal);
      }
    });
  }

  async deleteComment(id) {
    const comment = this.comments.find(c => c.id === id);
    if (!comment) return;

    const modal = window.adminApp.showModal(
      'Delete Comment',
      `<p>Are you sure you want to delete this comment?</p>
       <div class="comment-preview">"${window.adminApp.truncateText(comment.content, 100)}"</div>
       <p class="text-danger">This action cannot be undone.</p>`,
      [
        { text: 'Cancel', action: 'close', class: 'btn-secondary' },
        { text: 'Delete', action: 'delete', class: 'btn-danger' }
      ]
    );

    modal.addEventListener('modalAction', async (e) => {
      if (e.detail.action === 'delete') {
        try {
          const response = await api.deleteComment(id);
          if (response.success) {
            window.adminApp.closeModal(modal);
            window.adminApp.showSuccess('Comment deleted successfully');
            this.loadComments(this.currentPage);
          }
        } catch (error) {
          console.error('Error deleting comment:', error);
          window.adminApp.showError(error.message || 'Failed to delete comment');
        }
      }
    });
  }
}

// Initialize comments manager
window.commentsManager = new CommentsManager();
