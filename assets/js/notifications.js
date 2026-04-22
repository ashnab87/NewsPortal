// ===== PUSH NOTIFICATIONS FUNCTIONALITY =====

// Notification Manager
const NotificationManager = {
  permission: 'default',
  
  init() {
    this.checkPermission();
    this.bindEvents();
    this.scheduleNotifications();
  },
  
  // Check notification permission
  async checkPermission() {
    if ('Notification' in window) {
      this.permission = Notification.permission;
      
      if (this.permission === 'default') {
        this.showPermissionPrompt();
      }
    } else {
      console.warn('This browser does not support notifications');
    }
  },
  
  // Show permission prompt
  showPermissionPrompt() {
    const promptDiv = document.createElement('div');
    promptDiv.className = 'notification-prompt';
    promptDiv.innerHTML = `
      <div class="notification-prompt-content">
        <div class="notification-prompt-icon">
          <i class="fas fa-bell"></i>
        </div>
        <div class="notification-prompt-text">
          <h3 data-translate="enable_notifications">Enable Notifications</h3>
          <p data-translate="notification_description">Stay updated with breaking news and important updates</p>
        </div>
        <div class="notification-prompt-actions">
          <button class="btn btn-primary" id="enableNotifications" data-translate="enable">Enable</button>
          <button class="btn btn-secondary" id="dismissNotifications" data-translate="not_now">Not Now</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(promptDiv);
    
    // Bind events
    document.getElementById('enableNotifications')?.addEventListener('click', () => {
      this.requestPermission();
      promptDiv.remove();
    });
    
    document.getElementById('dismissNotifications')?.addEventListener('click', () => {
      promptDiv.remove();
      localStorage.setItem('notifications-dismissed', 'true');
    });
    
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
      if (promptDiv.parentElement) {
        promptDiv.remove();
      }
    }, 10000);
  },
  
  // Request notification permission
  async requestPermission() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      this.permission = permission;
      
      if (permission === 'granted') {
        this.showWelcomeNotification();
        localStorage.setItem('notifications-enabled', 'true');
      }
    }
  },
  
  // Show welcome notification
  showWelcomeNotification() {
    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
    const title = currentLang === 'ne' 
      ? 'न्यूजपोर्टलमा स्वागतम्!'
      : 'Welcome to NewsPortal!';
    const body = currentLang === 'ne'
      ? 'तपाईंले सूचनाहरू सक्षम गर्नुभयो। अब तपाईंले ब्रेकिङ न्यूज र महत्वपूर्ण अपडेटहरू प्राप्त गर्नुहुनेछ।'
      : 'You have enabled notifications. You will now receive breaking news and important updates.';
    
    this.showNotification(title, {
      body: body,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'welcome'
    });
  },
  
  // Show notification
  showNotification(title, options = {}) {
    if (this.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        ...options
      });
      
      // Auto-close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);
      
      // Handle click
      notification.onclick = () => {
        window.focus();
        notification.close();
        
        // Navigate to article if URL provided
        if (options.data && options.data.url) {
          window.location.href = options.data.url;
        }
      };
      
      return notification;
    }
  },
  
  // Send breaking news notification
  sendBreakingNewsNotification(article) {
    if (this.permission !== 'granted') return;
    
    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
    const title = currentLang === 'ne' ? 'ब्रेकिङ न्यूज' : 'Breaking News';
    
    this.showNotification(title, {
      body: article.title[currentLang],
      icon: article.image || '/favicon.ico',
      tag: 'breaking-news',
      requireInteraction: true,
      data: {
        url: `article.html?id=${article.id}`
      }
    });
  },
  
  // Schedule periodic notifications
  scheduleNotifications() {
    // Check for new breaking news every 5 minutes
    setInterval(() => {
      this.checkForBreakingNews();
    }, 5 * 60 * 1000);
    
    // Send daily news digest at 8 AM
    this.scheduleDailyDigest();
  },
  
  // Check for breaking news
  checkForBreakingNews() {
    if (this.permission !== 'granted') return;
    
    const lastNotificationTime = localStorage.getItem('last-notification-time');
    const now = Date.now();
    
    // Only send notifications if last one was more than 30 minutes ago
    if (lastNotificationTime && (now - parseInt(lastNotificationTime)) < 30 * 60 * 1000) {
      return;
    }
    
    // Simulate checking for new breaking news
    const breakingNews = DataManager.getBreakingNews();
    const latestNews = breakingNews[0];
    
    // Check if this is a new breaking news (within last 10 minutes)
    const newsAge = now - new Date(latestNews.timestamp).getTime();
    if (newsAge < 10 * 60 * 1000) {
      this.sendBreakingNewsNotification(latestNews);
      localStorage.setItem('last-notification-time', now.toString());
    }
  },
  
  // Schedule daily digest
  scheduleDailyDigest() {
    const now = new Date();
    const tomorrow8AM = new Date();
    tomorrow8AM.setDate(now.getDate() + 1);
    tomorrow8AM.setHours(8, 0, 0, 0);
    
    const timeUntil8AM = tomorrow8AM.getTime() - now.getTime();
    
    setTimeout(() => {
      this.sendDailyDigest();
      
      // Schedule for next day
      setInterval(() => {
        this.sendDailyDigest();
      }, 24 * 60 * 60 * 1000);
    }, timeUntil8AM);
  },
  
  // Send daily digest notification
  sendDailyDigest() {
    if (this.permission !== 'granted') return;
    
    const currentLang = LanguageManager?.getCurrentLanguage() || 'en';
    const title = currentLang === 'ne' 
      ? 'दैनिक समाचार सारांश'
      : 'Daily News Digest';
    const body = currentLang === 'ne'
      ? 'आजका मुख्य समाचारहरू हेर्नुहोस्'
      : 'Check out today\'s top stories';
    
    this.showNotification(title, {
      body: body,
      tag: 'daily-digest',
      data: {
        url: 'index.html'
      }
    });
  },
  
  // Bind events
  bindEvents() {
    // Listen for visibility change to update notifications
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        // Clear notifications when user returns to tab
        this.clearNotifications();
      }
    });
  },
  
  // Clear all notifications
  clearNotifications() {
    // This is a browser limitation - we can't programmatically clear notifications
    // But we can track them and avoid duplicates
  },
  
  // Check if notifications are enabled
  isEnabled() {
    return this.permission === 'granted';
  },
  
  // Disable notifications
  disable() {
    localStorage.setItem('notifications-enabled', 'false');
    // Note: Can't revoke permission programmatically
  }
};

// Service Worker registration for advanced notifications
const ServiceWorkerManager = {
  init() {
    if ('serviceWorker' in navigator) {
      this.registerServiceWorker();
    }
  },
  
  async registerServiceWorker() {
    try {
      // Create a simple service worker inline
      const swCode = `
        self.addEventListener('push', function(event) {
          const options = {
            body: event.data ? event.data.text() : 'New notification',
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            vibrate: [100, 50, 100],
            data: {
              dateOfArrival: Date.now(),
              primaryKey: 1
            }
          };
          
          event.waitUntil(
            self.registration.showNotification('NewsPortal', options)
          );
        });
        
        self.addEventListener('notificationclick', function(event) {
          event.notification.close();
          event.waitUntil(
            clients.openWindow('/')
          );
        });
      `;
      
      const blob = new Blob([swCode], { type: 'application/javascript' });
      const swUrl = URL.createObjectURL(blob);
      
      const registration = await navigator.serviceWorker.register(swUrl);
      console.log('Service Worker registered successfully');
      
      return registration;
    } catch (error) {
      console.warn('Service Worker registration failed:', error);
    }
  }
};

// Initialize notification system
document.addEventListener('DOMContentLoaded', () => {
  // Only show notification prompt if not previously dismissed
  const dismissed = localStorage.getItem('notifications-dismissed');
  if (!dismissed) {
    setTimeout(() => {
      NotificationManager.init();
    }, 3000); // Wait 3 seconds before showing prompt
  }
  
  ServiceWorkerManager.init();
});

// Export for global use
window.NotificationManager = NotificationManager;
