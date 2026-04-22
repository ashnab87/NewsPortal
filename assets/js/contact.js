// ===== CONTACT PAGE FUNCTIONALITY =====

// Contact form manager
const ContactForm = {
  init() {
    this.bindEvents();
  },
  
  bindEvents() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => this.handleSubmit(e));
    }
    
    // Real-time validation
    const inputs = contactForm?.querySelectorAll('input, textarea, select');
    inputs?.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.clearError(input.id));
    });
  },
  
  handleSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // Get form values
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value.trim();
    
    // Validate all fields
    let isValid = true;
    
    if (!firstName) {
      this.showError('firstName', 'First name is required');
      isValid = false;
    }
    
    if (!lastName) {
      this.showError('lastName', 'Last name is required');
      isValid = false;
    }
    
    if (!this.validateEmail(email)) {
      this.showError('contactEmail', 'Please enter a valid email address');
      isValid = false;
    }
    
    if (!subject) {
      this.showError('subject', 'Please select a subject');
      isValid = false;
    }
    
    if (!message || message.length < 10) {
      this.showError('message', 'Message must be at least 10 characters long');
      isValid = false;
    }
    
    if (!isValid) {
      return;
    }
    
    // Show loading state
    const submitBtn = form.querySelector('.submit-btn');
    this.setLoadingState(submitBtn, true);
    
    // Simulate form submission
    setTimeout(() => {
      this.handleSubmissionSuccess(form);
      this.setLoadingState(submitBtn, false);
    }, 2000);
  },
  
  validateField(field) {
    const value = field.value.trim();
    const fieldId = field.id;
    
    switch (fieldId) {
      case 'firstName':
      case 'lastName':
        if (!value) {
          this.showError(fieldId, `${field.labels[0].textContent} is required`);
          return false;
        }
        break;
        
      case 'contactEmail':
        if (!this.validateEmail(value)) {
          this.showError(fieldId, 'Please enter a valid email address');
          return false;
        }
        break;
        
      case 'subject':
        if (!value) {
          this.showError(fieldId, 'Please select a subject');
          return false;
        }
        break;
        
      case 'message':
        if (!value || value.length < 10) {
          this.showError(fieldId, 'Message must be at least 10 characters long');
          return false;
        }
        break;
    }
    
    this.showSuccess(fieldId);
    return true;
  },
  
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  
  showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    
    this.clearError(fieldId);
    
    formGroup.classList.add('error');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    formGroup.appendChild(errorDiv);
  },
  
  showSuccess(fieldId) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    
    this.clearError(fieldId);
    formGroup.classList.add('success');
  },
  
  clearError(fieldId) {
    const field = document.getElementById(fieldId);
    const formGroup = field.closest('.form-group');
    
    formGroup.classList.remove('error', 'success');
    const existingError = formGroup.querySelector('.error-message');
    if (existingError) {
      existingError.remove();
    }
  },
  
  setLoadingState(button, loading) {
    if (loading) {
      button.classList.add('loading');
      button.disabled = true;
      button.textContent = LanguageManager.getTranslation('loading') || 'Sending...';
    } else {
      button.classList.remove('loading');
      button.disabled = false;
      button.textContent = LanguageManager.getTranslation('send_message') || 'Send Message';
    }
  },
  
  handleSubmissionSuccess(form) {
    // Show success message
    const currentLang = LanguageManager.getCurrentLanguage();
    const successMessage = currentLang === 'ne' 
      ? 'तपाईंको सन्देश सफलतापूर्वक पठाइयो! हामी चाँडै जवाफ दिनेछौं।'
      : 'Your message has been sent successfully! We\'ll get back to you soon.';
    
    // Create success notification
    this.showNotification(successMessage, 'success');
    
    // Reset form
    form.reset();
    
    // Clear all validation states
    const formGroups = form.querySelectorAll('.form-group');
    formGroups.forEach(group => {
      group.classList.remove('error', 'success');
      const errorMsg = group.querySelector('.error-message');
      if (errorMsg) errorMsg.remove();
    });
  },
  
  showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
      existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
        <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 5000);
  }
};

// FAQ functionality
const FAQ = {
  init() {
    this.bindEvents();
  },
  
  bindEvents() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
      const question = item.querySelector('h3');
      if (question) {
        question.addEventListener('click', () => {
          item.classList.toggle('active');
        });
      }
    });
  }
};

// Initialize contact page functionality
document.addEventListener('DOMContentLoaded', () => {
  ContactForm.init();
  FAQ.init();
});

// Export for global use
window.ContactForm = ContactForm;
