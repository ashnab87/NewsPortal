// ===== ARTICLE PAGE FUNCTIONALITY =====

// Article page manager
const ArticlePage = {
  currentArticle: null,

  async init() {
    await this.loadArticle();
    this.bindEvents();
    this.initReadProgress();
    this.initVoiceControls();
  },

  // Get article identifier from URL (slug or id)
  getArticleIdentifierFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const slug = urlParams.get('slug');
    const id = urlParams.get('id');

    console.log('🔍 URL Parameters:', {
      slug,
      id,
      fullURL: window.location.href,
      search: window.location.search
    });

    return { slug, id };
  },

  // Load and display article
  async loadArticle() {
    const { slug, id } = this.getArticleIdentifierFromUrl();

    console.log('🔍 Loading article with:', { slug, id });

    if (!slug && !id) {
      console.error('❌ No slug or id provided');
      this.showError('Article not found');
      return;
    }

    // Show loading state
    this.showLoading();

    try {
      // Try API first if we have a slug
      if (slug) {
        console.log('🔄 Fetching article by slug:', slug);
        const response = await newsAPI.getArticle(slug);
        console.log('📡 API Response:', response);

        if (response.success && response.data) {
          console.log('✅ Article loaded from API:', response.data);
          this.currentArticle = newsAPI.transformArticle(response.data);
          console.log('🎯 Transformed article:', this.currentArticle);
          this.displayArticle();
          await this.loadComments();
          await this.loadRelatedArticles();
          return;
        } else {
          console.log('⚠️ API failed to load article:', response);
        }
      }

      // Fallback to static data if we have an id
      if (id) {
        console.log('🔄 Trying static data with id:', id);
        this.currentArticle = DataManager.getArticleById(id);
        if (this.currentArticle) {
          console.log('✅ Article loaded from static data:', this.currentArticle);
          this.displayArticle();
          this.loadComments();
          this.loadRelatedArticles();
          return;
        } else {
          console.log('⚠️ Static data failed to load article with id:', id);
        }
      }

      // If we get here, article wasn't found
      console.error('❌ Article not found anywhere');
      this.showError('Article not found');
    } catch (error) {
      console.error('❌ Error loading article:', error);

      // Try fallback to static data
      if (id) {
        console.log('🔄 Trying static data fallback with id:', id);
        this.currentArticle = DataManager.getArticleById(id);
        if (this.currentArticle) {
          console.log('✅ Article loaded from static fallback:', this.currentArticle);
          this.displayArticle();
          this.loadComments();
          this.loadRelatedArticles();
          return;
        }
      }

      console.error('❌ All loading methods failed');
      this.showError('Failed to load article');
    }
  },

  showLoading() {
    const articleContainer = document.querySelector('.article-container');
    if (articleContainer) {
      articleContainer.innerHTML = `
        <div class="article-loading">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Loading article...</p>
        </div>
      `;
    }
  },

  // Display article content
  displayArticle() {
    const article = this.currentArticle;
    const isFromAPI = !!article.slug;
    const currentLang = LanguageManager.getCurrentLanguage();

    // Update page title
    const title = isFromAPI ? article.title : article.title[currentLang];
    document.title = `${title} - NewsPortal`;

    const titleElement = document.getElementById('articleTitle');
    if (titleElement) {
      titleElement.textContent = title;
    }
    
    // Update breadcrumb
    const breadcrumbCategory = document.getElementById('breadcrumbCategory');
    if (breadcrumbCategory) {
      const categoryText = isFromAPI ? article.category : LanguageManager.getTranslation(article.category);
      breadcrumbCategory.textContent = categoryText;
    }

    // Update article meta
    const categoryElement = document.getElementById('articleCategory');
    if (categoryElement) {
      const categoryText = isFromAPI ? article.category : LanguageManager.getTranslation(article.category);
      categoryElement.textContent = categoryText;
    }

    const dateElement = document.getElementById('articleDate');
    if (dateElement) {
      const publishDate = isFromAPI ? article.publishDate : article.publishDate;
      dateElement.textContent = LanguageManager.formatDate(publishDate);
    }

    const readingTimeElement = document.getElementById('readingTime');
    if (readingTimeElement) {
      if (isFromAPI) {
        const readingTime = Math.ceil(article.content.split(' ').length / 200);
        readingTimeElement.textContent = `${readingTime} min read`;
      } else {
        readingTimeElement.textContent = LanguageManager.getReadingTimeText(article.readingTime);
      }
    }

    // Update article title
    const titleMainElement = document.getElementById('articleTitleMain');
    if (titleMainElement) {
      titleMainElement.textContent = title;
    }

    // Update author info
    const authorNameElement = document.getElementById('authorName');
    if (authorNameElement) {
      authorNameElement.textContent = article.author.name;
    }

    const authorTitleElement = document.getElementById('authorTitle');
    if (authorTitleElement && !isFromAPI && article.author.title) {
      authorTitleElement.textContent = article.author.title;
    }

    const authorAvatarElement = document.getElementById('authorAvatar');
    if (authorAvatarElement && article.author.avatar) {
      authorAvatarElement.src = article.author.avatar;
    }

    // Update article image
    const articleImage = document.getElementById('articleImage');
    const imageCaption = document.getElementById('imageCaption');

    let imageUrl = null;
    let imageAlt = title;

    if (isFromAPI) {
      // Handle API data - same logic as category page
      if (article.featuredImage) {
        if (typeof article.featuredImage === 'string') {
          try {
            const imageData = JSON.parse(article.featuredImage);
            imageUrl = imageData.url;
            imageAlt = imageData.alt || title;
          } catch (e) {
            imageUrl = article.featuredImage;
          }
        } else if (article.featuredImage.url) {
          imageUrl = article.featuredImage.url;
          imageAlt = article.featuredImage.alt || title;
        }
      }
    } else {
      imageUrl = article.image;
    }

    if (articleImage && imageUrl) {
      articleImage.src = imageUrl;
      articleImage.alt = imageAlt;

      if (imageCaption) {
        if (isFromAPI && article.featuredImage) {
          if (typeof article.featuredImage === 'string') {
            try {
              const imageData = JSON.parse(article.featuredImage);
              if (imageData.caption) {
                imageCaption.textContent = imageData.caption;
              }
            } catch (e) {
              // No caption available
            }
          } else if (article.featuredImage.caption) {
            imageCaption.textContent = article.featuredImage.caption;
          }
        } else if (!isFromAPI && article.imageCaption) {
          imageCaption.textContent = article.imageCaption[currentLang];
        }
      }
    }

    // Update article content
    const articleBody = document.getElementById('articleBody');
    if (articleBody) {
      if (isFromAPI) {
        articleBody.innerHTML = article.content;
      } else if (article.content && article.content[currentLang]) {
        articleBody.innerHTML = article.content[currentLang];
      } else {
        // Fallback to excerpt if no full content
        const excerpt = isFromAPI ? article.excerpt : article.excerpt[currentLang];
        articleBody.innerHTML = `<p>${excerpt}</p>`;
      }
    }
    
    // Update tags
    this.displayTags();
  },
  
  // Display article tags
  displayTags() {
    const tagsContainer = document.getElementById('articleTags');
    if (!tagsContainer || !this.currentArticle.tags) return;
    
    tagsContainer.innerHTML = this.currentArticle.tags.map(tag => 
      `<a href="#" class="tag" onclick="ArticlePage.searchByTag('${tag}')">${tag}</a>`
    ).join('');
  },
  
  // Search by tag
  searchByTag(tag) {
    window.location.href = `index.html?search=${encodeURIComponent(tag)}`;
  },
  
  // Load and display comments
  async loadComments() {
    const commentsContainer = document.getElementById('commentsList');
    if (!commentsContainer || !this.currentArticle) return;

    try {
      console.log('🔄 Loading comments for article:', this.currentArticle.id);

      const response = await fetch(`http://localhost:3000/api/comments/article/${this.currentArticle.id}`);
      const result = await response.json();

      console.log('📡 Comments response:', result);

      if (result.success && result.data) {
        const comments = result.data;
        console.log('✅ Found comments:', comments.length);

        // Update header
        const commentsHeader = document.querySelector('.comments-section h3');
        if (commentsHeader) {
          commentsHeader.textContent = `Comments (${comments.length})`;
        }

        // Display comments
        if (comments.length > 0) {
          commentsContainer.innerHTML = comments.map(comment => this.renderSimpleComment(comment)).join('');
        } else {
          commentsContainer.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
        }
      } else {
        console.log('⚠️ No comments found');
        commentsContainer.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
      }

    } catch (error) {
      console.error('❌ Error loading comments:', error);
      commentsContainer.innerHTML = '<p>Failed to load comments.</p>';
    }
  },

  // Simple comment renderer
  renderSimpleComment(comment) {
    const date = new Date(comment.created_at).toLocaleDateString();
    return `
      <div class="comment">
        <div class="comment-header">
          <strong>${comment.author_name}</strong>
          <span class="comment-date">${date}</span>
        </div>
        <div class="comment-content">
          ${comment.content}
        </div>
      </div>
    `;
  },

  // Update comment count display
  updateCommentCount(count) {
    const commentHeader = document.querySelector('.comments-section h3');
    if (commentHeader) {
      const currentLang = LanguageManager.getCurrentLanguage();
      const countText = currentLang === 'ne'
        ? `टिप्पणीहरू (${count})`
        : `Comments (${count})`;
      commentHeader.textContent = countText;
    }
  },

  // Render individual comment
  renderComment(comment, isFromAPI = false) {
    const currentLang = LanguageManager.getCurrentLanguage();
    const replyText = currentLang === 'ne' ? 'जवाफ दिनुहोस्' : 'Reply';
    const repliesText = currentLang === 'ne' ? 'जवाफहरू' : 'Replies';

    const verifiedBadge = comment.verified ?
      `<span class="verified-badge" title="Verified User"><i class="fas fa-check-circle"></i></span>` : '';

    const expertBadge = comment.badge ?
      `<span class="expert-badge">${comment.badge}</span>` : '';

    const websiteLink = comment.website ?
      `<a href="${comment.website}" target="_blank" class="website-link" title="Visit Website"><i class="fas fa-external-link-alt"></i></a>` : '';

    const location = comment.location ?
      `<span class="comment-location"><i class="fas fa-map-marker-alt"></i> ${comment.location}</span>` : '';

    const repliesHtml = comment.replies && comment.replies.length > 0 ?
      `<div class="comment-replies">
        <div class="replies-header">
          <span class="replies-count">${comment.replies.length} ${repliesText}</span>
        </div>
        ${comment.replies.map(reply => this.renderReply(reply, comment.id)).join('')}
      </div>` : '';

    return `
      <div class="comment" data-comment-id="${comment.id}">
        <div class="comment-avatar">
          <img src="${comment.avatar}" alt="${comment.name}" loading="lazy">
        </div>
        <div class="comment-content">
          <div class="comment-header">
            <div class="comment-author-info">
              <span class="comment-author">${comment.name}</span>
              ${verifiedBadge}
              ${expertBadge}
              ${websiteLink}
            </div>
            <div class="comment-meta">
              <span class="comment-date">${LanguageManager.formatRelativeTime(comment.date)}</span>
              ${location}
            </div>
          </div>
          <div class="comment-text">${comment.text}</div>
          <div class="comment-actions">
            <button class="comment-action like-btn" data-action="like" data-comment-id="${comment.id}">
              <i class="fas fa-thumbs-up"></i>
              <span class="like-count">${comment.likes || 0}</span>
            </button>
            <button class="comment-action dislike-btn" data-action="dislike" data-comment-id="${comment.id}">
              <i class="fas fa-thumbs-down"></i>
              <span class="dislike-count">${comment.dislikes || 0}</span>
            </button>
            <button class="comment-action reply-btn" data-action="reply" data-comment-id="${comment.id}">
              <i class="fas fa-reply"></i>
              ${replyText}
            </button>
            <button class="comment-action share-btn" data-action="share" data-comment-id="${comment.id}">
              <i class="fas fa-share"></i>
              Share
            </button>
          </div>
          <div class="reply-form-container" id="replyForm-${comment.id}" style="display: none;">
            ${this.renderReplyForm(comment.id)}
          </div>
          ${repliesHtml}
        </div>
      </div>
    `;
  },

  // Render reply
  renderReply(reply, parentId) {
    const verifiedBadge = reply.verified ?
      `<span class="verified-badge" title="Verified User"><i class="fas fa-check-circle"></i></span>` : '';

    return `
      <div class="comment-reply" data-reply-id="${reply.id}" data-parent-id="${parentId}">
        <div class="comment-avatar">
          <img src="${reply.avatar}" alt="${reply.name}" loading="lazy">
        </div>
        <div class="comment-content">
          <div class="comment-header">
            <div class="comment-author-info">
              <span class="comment-author">${reply.name}</span>
              ${verifiedBadge}
            </div>
            <span class="comment-date">${LanguageManager.formatRelativeTime(reply.date)}</span>
          </div>
          <div class="comment-text">${reply.text}</div>
          <div class="comment-actions">
            <button class="comment-action like-btn" data-action="like" data-comment-id="${parentId}" data-reply-id="${reply.id}">
              <i class="fas fa-thumbs-up"></i>
              <span class="like-count">${reply.likes || 0}</span>
            </button>
            <button class="comment-action dislike-btn" data-action="dislike" data-comment-id="${parentId}" data-reply-id="${reply.id}">
              <i class="fas fa-thumbs-down"></i>
              <span class="dislike-count">${reply.dislikes || 0}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // Render reply form
  renderReplyForm(commentId) {
    const currentLang = LanguageManager.getCurrentLanguage();
    const namePlaceholder = currentLang === 'ne' ? 'तपाईंको नाम' : 'Your Name';
    const emailPlaceholder = currentLang === 'ne' ? 'तपाईंको इमेल' : 'Your Email';
    const replyPlaceholder = currentLang === 'ne' ? 'तपाईंको जवाफ' : 'Your Reply';
    const postReplyText = currentLang === 'ne' ? 'जवाफ पोस्ट गर्नुहोस्' : 'Post Reply';
    const cancelText = currentLang === 'ne' ? 'रद्द गर्नुहोस्' : 'Cancel';

    return `
      <form class="reply-form" data-parent-id="${commentId}">
        <div class="form-row">
          <div class="form-group">
            <input type="text" name="name" placeholder="${namePlaceholder}" required>
          </div>
          <div class="form-group">
            <input type="email" name="email" placeholder="${emailPlaceholder}" required>
          </div>
        </div>
        <div class="form-group">
          <textarea name="text" placeholder="${replyPlaceholder}" rows="3" required></textarea>
        </div>
        <div class="form-actions">
          <button type="submit" class="submit-btn">${postReplyText}</button>
          <button type="button" class="cancel-btn" onclick="this.closest('.reply-form-container').style.display='none'">${cancelText}</button>
        </div>
      </form>
    `;
  },
  
  // Load related articles
  loadRelatedArticles() {
    const relatedArticles = DataManager.getRelatedArticles(this.currentArticle.id, 3);
    const container = document.getElementById('relatedArticlesGrid');
    
    if (!container) return;
    
    if (relatedArticles.length === 0) {
      container.innerHTML = '<p>No related articles found.</p>';
      return;
    }
    
    container.innerHTML = relatedArticles.map(article => this.createRelatedArticleCard(article)).join('');
  },
  
  // Create related article card
  createRelatedArticleCard(article) {
    const currentLang = LanguageManager.getCurrentLanguage();

    // Default placeholder images based on category
    const defaultImages = {
      'business': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop',
      'technology': 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=250&fit=crop',
      'sports': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=250&fit=crop',
      'international': 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=400&h=250&fit=crop',
      'national': 'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=400&h=250&fit=crop',
      'entertainment': 'https://images.unsplash.com/photo-1489599735734-79b4169c2a78?w=400&h=250&fit=crop',
      'default': 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=250&fit=crop'
    };

    // Use article image or fallback to category-specific placeholder
    const imageUrl = article.image || defaultImages[article.category] || defaultImages.default;
    const imageAlt = article.imageAlt ? article.imageAlt[currentLang] : article.title[currentLang];

    return `
      <article class="news-card">
        <div class="news-card-image">
          <img src="${imageUrl}" alt="${imageAlt}" loading="lazy">
          <span class="news-card-category">${LanguageManager.getTranslation(article.category)}</span>
        </div>
        <div class="news-card-content">
          <h3 class="news-card-title">
            <a href="article.html?id=${article.id}">${article.title[currentLang]}</a>
          </h3>
          <p class="news-card-excerpt">${article.excerpt[currentLang]}</p>
          <div class="news-card-meta">
            <div class="news-card-author">
              <span>${article.author ? article.author.name : 'NewsPortal'}</span>
            </div>
            <div class="news-card-date">${LanguageManager.formatRelativeTime(article.publishDate)}</div>
          </div>
        </div>
      </article>
    `;
  },
  
  // Handle comment submission
  async handleCommentSubmission(event) {
    event.preventDefault();

    const form = event.target;
    const name = form.querySelector('#commentName').value.trim();
    const email = form.querySelector('#commentEmail').value.trim();
    const website = form.querySelector('#commentWebsite')?.value.trim() || '';
    const text = form.querySelector('#commentText').value.trim();

    if (!name || !email || !text) {
      this.showNotification('Please fill in all required fields.', 'error');
      return;
    }

    // Validate email
    if (!this.isValidEmail(email)) {
      this.showNotification('Please enter a valid email address.', 'error');
      return;
    }

    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      console.log('📝 Submitting comment to backend API...');
      console.log('Article ID:', this.currentArticle.id);
      console.log('Comment data:', { name, email, text });

      // Submit comment to backend API
      const response = await newsAPI.postComment({
        article_id: parseInt(this.currentArticle.id),
        author_name: name,
        author_email: email,
        content: text,
        parent_id: null
      });

      console.log('📡 Comment submission response:', response);

      if (response.success) {
        // Reset form
        form.reset();

        // Show success message
        const currentLang = LanguageManager.getCurrentLanguage();
        const message = currentLang === 'ne'
          ? 'तपाईंको टिप्पणी सफलतापूर्वक पेश गरियो! यो समीक्षा पछि प्रकाशित हुनेछ।'
          : 'Your comment has been submitted successfully! It will be published after review.';
        this.showNotification(message, 'success');

        // Reload comments to show any approved ones
        await this.loadComments();

        // Scroll to comments section
        document.getElementById('commentsList').scrollIntoView({ behavior: 'smooth' });
      } else {
        throw new Error(response.message || 'Failed to submit comment');
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      const currentLang = LanguageManager.getCurrentLanguage();
      const errorMessage = currentLang === 'ne'
        ? 'टिप्पणी पेश गर्न असफल भयो। कृपया फेरि प्रयास गर्नुहोस्।'
        : 'Failed to submit comment. Please try again.';
      this.showNotification(errorMessage, 'error');
    } finally {
      // Reset button state
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  },

  // Handle reply submission
  async handleReplySubmission(event) {
    event.preventDefault();

    const form = event.target;
    const parentId = form.dataset.parentId;
    const name = form.querySelector('input[name="name"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const text = form.querySelector('textarea[name="text"]').value.trim();

    if (!name || !email || !text) {
      this.showNotification('Please fill in all fields.', 'error');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.showNotification('Please enter a valid email address.', 'error');
      return;
    }

    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      // Submit reply to backend API
      const response = await newsAPI.postComment({
        article_id: parseInt(this.currentArticle.id),
        author_name: name,
        author_email: email,
        content: text,
        parent_id: parseInt(parentId)
      });

      if (response.success) {
        // Reset form and hide reply form
        form.reset();
        form.style.display = 'none';

        // Show success message
        const currentLang = LanguageManager.getCurrentLanguage();
        const message = currentLang === 'ne'
          ? 'तपाईंको जवाफ सफलतापूर्वक पेश गरियो! यो समीक्षा पछि प्रकाशित हुनेछ।'
          : 'Your reply has been submitted successfully! It will be published after review.';
        this.showNotification(message, 'success');

        // Reload comments to show any approved ones
        await this.loadComments();
      } else {
        throw new Error(response.message || 'Failed to submit reply');
      }
    } catch (error) {
      console.error('Error submitting reply:', error);
      const currentLang = LanguageManager.getCurrentLanguage();
      const errorMessage = currentLang === 'ne'
        ? 'जवाफ पेश गर्न असफल भयो। कृपया फेरि प्रयास गर्नुहोस्।'
        : 'Failed to submit reply. Please try again.';
      this.showNotification(errorMessage, 'error');
    } finally {
      // Reset button state
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  },

  // Bind comment interaction events
  bindCommentEvents() {
    const commentsContainer = document.getElementById('commentsList');
    if (!commentsContainer) return;

    // Like/Dislike buttons
    commentsContainer.addEventListener('click', (e) => {
      const button = e.target.closest('.comment-action');
      if (!button) return;

      const action = button.dataset.action;
      const commentId = button.dataset.commentId;
      const replyId = button.dataset.replyId;

      switch (action) {
        case 'like':
          this.handleLike(commentId, replyId);
          break;
        case 'dislike':
          this.handleDislike(commentId, replyId);
          break;
        case 'reply':
          this.showReplyForm(commentId);
          break;
        case 'share':
          this.shareComment(commentId);
          break;
      }
    });

    // Reply form submissions
    commentsContainer.addEventListener('submit', (e) => {
      if (e.target.classList.contains('reply-form')) {
        this.handleReplySubmission(e);
      }
    });
  },

  // Handle like action
  handleLike(commentId, replyId = null) {
    const isReply = !!replyId;
    DataManager.toggleCommentLike(this.currentArticle.id, commentId, isReply, replyId);

    // Update UI
    const selector = isReply
      ? `[data-reply-id="${replyId}"] .like-count`
      : `[data-comment-id="${commentId}"] .like-count`;
    const likeCountElement = document.querySelector(selector);

    if (likeCountElement) {
      const currentCount = parseInt(likeCountElement.textContent) || 0;
      likeCountElement.textContent = currentCount + 1;

      // Add animation
      likeCountElement.parentElement.classList.add('liked');
      setTimeout(() => {
        likeCountElement.parentElement.classList.remove('liked');
      }, 300);
    }
  },

  // Handle dislike action
  handleDislike(commentId, replyId = null) {
    const isReply = !!replyId;
    DataManager.toggleCommentDislike(this.currentArticle.id, commentId, isReply, replyId);

    // Update UI
    const selector = isReply
      ? `[data-reply-id="${replyId}"] .dislike-count`
      : `[data-comment-id="${commentId}"] .dislike-count`;
    const dislikeCountElement = document.querySelector(selector);

    if (dislikeCountElement) {
      const currentCount = parseInt(dislikeCountElement.textContent) || 0;
      dislikeCountElement.textContent = currentCount + 1;

      // Add animation
      dislikeCountElement.parentElement.classList.add('disliked');
      setTimeout(() => {
        dislikeCountElement.parentElement.classList.remove('disliked');
      }, 300);
    }
  },

  // Show reply form
  showReplyForm(commentId) {
    // Hide all other reply forms
    document.querySelectorAll('.reply-form-container').forEach(container => {
      container.style.display = 'none';
    });

    // Show the specific reply form
    const replyForm = document.getElementById(`replyForm-${commentId}`);
    if (replyForm) {
      replyForm.style.display = 'block';
      replyForm.querySelector('input[name="name"]').focus();
    }
  },

  // Share comment
  shareComment(commentId) {
    const url = `${window.location.href}#comment-${commentId}`;

    if (navigator.share) {
      navigator.share({
        title: 'Check out this comment',
        url: url
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(url).then(() => {
        this.showNotification('Comment link copied to clipboard!', 'success');
      });
    }
  },

  // Email validation
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Show notification
  showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.comment-notification');
    if (existingNotification) {
      existingNotification.remove();
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `comment-notification ${type}`;
    notification.innerHTML = `
      <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
      <span>${message}</span>
      <button class="close-notification" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    `;

    // Add to page
    const commentsSection = document.querySelector('.comments-section');
    if (commentsSection) {
      commentsSection.insertBefore(notification, commentsSection.firstChild);

      // Auto remove after 5 seconds
      setTimeout(() => {
        if (notification.parentElement) {
          notification.remove();
        }
      }, 5000);
    }
  },
  
  // Show error message
  showError(message) {
    const container = document.querySelector('.container');
    if (container) {
      container.innerHTML = `
        <div class="error-container">
          <div class="error-content">
            <div class="error-icon">
              <i class="fas fa-exclamation-triangle"></i>
            </div>
            <h2>Error</h2>
            <p>${message}</p>
            <div class="error-actions">
              <a href="index.html" class="btn btn-primary">
                <i class="fas fa-home"></i>
                Go Back to Home
              </a>
              <button onclick="window.location.reload()" class="btn btn-secondary">
                <i class="fas fa-redo"></i>
                Try Again
              </button>
            </div>
          </div>
        </div>
      `;
    }
  },
  
  // Bind event listeners
  bindEvents() {
    // Simple comment form submission
    const commentForm = document.getElementById('commentForm');
    if (commentForm) {
      commentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.submitComment(e);
      });
    }

    // Social sharing
    this.bindSocialSharing();
  },

  // Simple comment submission
  async submitComment(event) {
    const form = event.target;
    const submitBtn = document.getElementById('submitBtn');

    // Get form data
    const name = document.getElementById('commentName').value.trim();
    const email = document.getElementById('commentEmail').value.trim();
    const comment = document.getElementById('commentText').value.trim();

    // Basic validation
    if (!name || !email || !comment) {
      alert('Please fill in all required fields.');
      return;
    }

    // Show loading
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      console.log('📝 Submitting comment...');
      console.log('Article ID:', this.currentArticle?.id);
      console.log('Data:', { name, email, comment });

      // Submit to backend
      const response = await fetch('http://localhost:3000/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          article_id: parseInt(this.currentArticle?.id || 5),
          author_name: name,
          author_email: email,
          content: comment
        })
      });

      const result = await response.json();
      console.log('📡 Response:', result);

      if (result.success) {
        alert('Comment submitted successfully! It will be reviewed before publication.');
        form.reset();
        this.loadComments(); // Reload comments
      } else {
        alert('Failed to submit comment: ' + (result.message || 'Unknown error'));
      }

    } catch (error) {
      console.error('❌ Error:', error);
      alert('Failed to submit comment. Please try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Post Comment';
    }
  },
  
  // Bind social sharing events
  bindSocialSharing() {
    // Social sharing is handled by global functions
    // defined in the HTML onclick attributes
  },

  // Initialize read progress bar
  initReadProgress() {
    // Create progress bar
    const progressBar = document.createElement('div');
    progressBar.className = 'read-progress';
    progressBar.innerHTML = '<div class="read-progress-bar"></div>';
    document.body.appendChild(progressBar);

    // Update progress on scroll
    window.addEventListener('scroll', this.updateReadProgress.bind(this));
  },

  // Update read progress
  updateReadProgress() {
    const articleBody = document.getElementById('articleBody');
    if (!articleBody) return;

    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight - windowHeight;
    const scrollTop = window.pageYOffset;

    // Calculate article reading progress
    const articleTop = articleBody.offsetTop;
    const articleHeight = articleBody.offsetHeight;
    const articleBottom = articleTop + articleHeight;

    let progress = 0;

    if (scrollTop >= articleTop) {
      if (scrollTop >= articleBottom - windowHeight) {
        progress = 100;
      } else {
        const readHeight = scrollTop - articleTop + windowHeight;
        progress = Math.min((readHeight / articleHeight) * 100, 100);
      }
    }

    // Update progress bar
    const progressBarFill = document.querySelector('.read-progress-bar');
    if (progressBarFill) {
      progressBarFill.style.width = `${progress}%`;
    }

    // Show/hide progress bar
    const progressBar = document.querySelector('.read-progress');
    if (progressBar) {
      if (scrollTop > 100) {
        progressBar.classList.add('visible');
      } else {
        progressBar.classList.remove('visible');
      }
    }
  },

  // Initialize voice controls
  initVoiceControls() {
    // Check if speech synthesis is supported
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      return;
    }

    // Create voice controls
    const voiceControls = document.createElement('div');
    voiceControls.className = 'voice-controls';
    voiceControls.innerHTML = `
      <button class="voice-btn" id="playBtn" title="Play Article">
        <i class="fas fa-play"></i>
      </button>
      <button class="voice-btn" id="pauseBtn" title="Pause" style="display: none;">
        <i class="fas fa-pause"></i>
      </button>
      <button class="voice-btn" id="stopBtn" title="Stop" style="display: none;">
        <i class="fas fa-stop"></i>
      </button>
    `;
    document.body.appendChild(voiceControls);

    this.bindVoiceEvents();
  },

  // Bind voice control events
  bindVoiceEvents() {
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const stopBtn = document.getElementById('stopBtn');

    if (playBtn) {
      playBtn.addEventListener('click', () => this.playArticle());
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => this.pauseArticle());
    }

    if (stopBtn) {
      stopBtn.addEventListener('click', () => this.stopArticle());
    }
  },

  // Play article with voice
  playArticle() {
    const articleBody = document.getElementById('articleBody');
    if (!articleBody) return;

    // Get article text
    const articleText = this.extractTextFromHTML(articleBody.innerHTML);

    if (!articleText.trim()) {
      alert('No text content found to read');
      return;
    }

    // Create speech synthesis utterance
    this.utterance = new SpeechSynthesisUtterance(articleText);

    // Set voice properties
    this.utterance.rate = 0.9;
    this.utterance.pitch = 1;
    this.utterance.volume = 1;

    // Set language based on current language
    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
    this.utterance.lang = currentLang === 'ne' ? 'ne-NP' : 'en-US';

    // Event handlers
    this.utterance.onstart = () => {
      this.updateVoiceButtons('playing');
    };

    this.utterance.onend = () => {
      this.updateVoiceButtons('stopped');
    };

    this.utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      this.updateVoiceButtons('stopped');
    };

    // Start speaking
    speechSynthesis.speak(this.utterance);
  },

  // Pause article playback
  pauseArticle() {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
      speechSynthesis.pause();
      this.updateVoiceButtons('paused');
    } else if (speechSynthesis.paused) {
      speechSynthesis.resume();
      this.updateVoiceButtons('playing');
    }
  },

  // Stop article playback
  stopArticle() {
    speechSynthesis.cancel();
    this.updateVoiceButtons('stopped');
  },

  // Update voice control buttons
  updateVoiceButtons(state) {
    const playBtn = document.getElementById('playBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const stopBtn = document.getElementById('stopBtn');

    if (!playBtn || !pauseBtn || !stopBtn) return;

    // Reset all buttons
    [playBtn, pauseBtn, stopBtn].forEach(btn => {
      btn.style.display = 'none';
      btn.classList.remove('active', 'paused');
    });

    switch (state) {
      case 'playing':
        pauseBtn.style.display = 'flex';
        stopBtn.style.display = 'flex';
        pauseBtn.classList.add('active');
        break;
      case 'paused':
        pauseBtn.style.display = 'flex';
        stopBtn.style.display = 'flex';
        pauseBtn.classList.add('paused');
        pauseBtn.querySelector('i').className = 'fas fa-play';
        break;
      case 'stopped':
      default:
        playBtn.style.display = 'flex';
        if (pauseBtn.querySelector('i')) {
          pauseBtn.querySelector('i').className = 'fas fa-pause';
        }
        break;
    }
  },

  // Extract text from HTML
  extractTextFromHTML(html) {
    // Create a temporary div to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Remove script and style elements
    const scripts = tempDiv.querySelectorAll('script, style');
    scripts.forEach(script => script.remove());

    // Get text content and clean it up
    let text = tempDiv.textContent || tempDiv.innerText || '';

    // Clean up whitespace
    text = text.replace(/\s+/g, ' ').trim();

    return text;
  }
};

// Social sharing functions
function shareOnFacebook() {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(document.title);
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
}

function shareOnTwitter() {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(document.title);
  window.open(`https://twitter.com/intent/tweet?url=${url}&text=${title}`, '_blank', 'width=600,height=400');
}

function shareOnLinkedIn() {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(document.title);
  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'width=600,height=400');
}

function shareOnWhatsApp() {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(document.title);
  window.open(`https://wa.me/?text=${title} ${url}`, '_blank');
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href).then(() => {
    const currentLang = LanguageManager.getCurrentLanguage();
    const message = currentLang === 'ne'
      ? 'लिङ्क कपी गरियो!'
      : 'Link copied to clipboard!';
    alert(message);
  }).catch(() => {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = window.location.href;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    
    const currentLang = LanguageManager.getCurrentLanguage();
    const message = currentLang === 'ne'
      ? 'लिङ्क कपी गरियो!'
      : 'Link copied to clipboard!';
    alert(message);
  });
}

// Initialize article page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  ArticlePage.init();
  
  // Listen for language changes
  document.addEventListener('languageChanged', () => {
    if (ArticlePage.currentArticle) {
      ArticlePage.displayArticle();
      ArticlePage.loadComments();
      ArticlePage.loadRelatedArticles();
    }
  });
});

// Export for global use
window.ArticlePage = ArticlePage;

// Global function to test comment submission
window.testCommentSubmission = async function(articleId = null) {
  console.log('🧪 Testing comment submission...');

  const testArticleId = articleId || (ArticlePage.currentArticle ? ArticlePage.currentArticle.id : 5);

  try {
    const response = await newsAPI.postComment({
      article_id: testArticleId,
      author_name: 'Test User Browser',
      author_email: 'testbrowser@example.com',
      content: 'This is a test comment submitted from the browser console.',
      parent_id: null
    });

    console.log('📡 Comment submission result:', response);

    if (response.success) {
      console.log('✅ Comment submitted successfully!');
      console.log('💡 Refresh the page or check admin panel to see the comment');
    } else {
      console.log('❌ Comment submission failed:', response.message);
    }
  } catch (error) {
    console.error('❌ Error testing comment submission:', error);
  }
};

// Test function for debugging article loading
window.testArticleAPI = async function(slug) {
  console.log('🧪 Testing Article API with slug:', slug);
  try {
    const response = await fetch(`http://localhost:3000/api/articles/${slug}`);
    const data = await response.json();
    console.log('📡 Direct API Test Result:', data);

    if (data.success && data.data) {
      console.log('✅ Article API working! Found article:', data.data.title);
      console.log('🎯 Article data:', data.data);
      return data.data;
    } else {
      console.log('⚠️ Article not found or API error:', data);
      return null;
    }
  } catch (error) {
    console.error('❌ Article API Test Failed:', error);
    return null;
  }
};

// Test function to list all available articles
window.testListArticles = async function() {
  console.log('🧪 Testing Articles List API...');
  try {
    const response = await fetch('http://localhost:3000/api/articles?status=published&limit=50');
    const data = await response.json();
    console.log('📡 Articles List API Result:', data);

    if (data.success && data.data) {
      console.log('✅ Found', data.data.length, 'published articles from admin panel:');
      data.data.forEach((article, index) => {
        console.log(`${index + 1}. "${article.title}" (slug: ${article.slug})`);
        console.log(`   📄 URL: http://localhost:3000/article.html?slug=${article.slug}`);
        console.log(`   📊 Status: ${article.status} | Featured: ${article.isFeatured} | Breaking: ${article.isBreaking}`);
        console.log('   ---');
      });
      return data.data;
    } else {
      console.log('⚠️ No articles found or API error:', data);
      return [];
    }
  } catch (error) {
    console.error('❌ Articles List API Test Failed:', error);
    return [];
  }
};

// Debug function to test current page article loading
window.debugCurrentArticle = function() {
  console.log('🔍 Debugging current article page...');
  console.log('📍 Current URL:', window.location.href);

  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('slug');
  const id = urlParams.get('id');

  console.log('🎯 URL Parameters:', { slug, id });

  if (slug) {
    console.log('🔄 Testing article with slug:', slug);
    testArticleAPI(slug);
  } else if (id) {
    console.log('🔄 Testing article with id:', id);
    console.log('⚠️ Using ID instead of slug - this might be the issue!');
  } else {
    console.log('❌ No slug or id found in URL!');
  }
};
