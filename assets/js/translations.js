// ===== TRANSLATION SYSTEM =====

// Translation data
const translations = {
  en: {
    // Navigation
    home: "Home",
    categories: "Categories",
    trending: "Trending",
    contact: "Contact",
    about: "About Us",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    
    // Categories
    national: "National",
    international: "International",
    sports: "Sports",
    technology: "Technology",
    business: "Business",
    entertainment: "Entertainment",
    
    // Search and Filter
    search_placeholder: "Search news...",
    filter_by_date: "Filter by Date",
    sort_by: "Sort by",
    all_time: "All Time",
    today: "Today",
    this_week: "This Week",
    this_month: "This Month",
    latest: "Latest",
    popular: "Popular",
    all: "All",
    
    // Content
    breaking: "Breaking News",
    trending_news: "Trending News",
    latest_news: "Latest News",
    featured_news: "Featured News",
    view_all: "View All",
    load_more: "Load More Articles",
    read_more: "Read More",
    
    // Article
    article: "Article",
    author: "Author",
    published: "Published",
    reading_time: "min read",
    share: "Share",
    tags: "Tags",
    related_articles: "Related Articles",
    
    // Comments
    comments: "Comments",
    leave_comment: "Leave a Comment",
    your_name: "Your Name",
    your_email: "Your Email",
    your_comment: "Your Comment",
    post_comment: "Post Comment",

    // Trending Page
    trending_description: "Discover the most popular and talked-about news stories that are trending right now",
    trending_articles: "Trending Articles",
    total_views: "Total Views",
    filter_by_category: "Filter by Category",
    all_categories: "All Categories",
    sort_by: "Sort by",
    most_trending: "Most Trending",
    most_viewed: "Most Viewed",
    most_liked: "Most Liked",
    most_recent: "Most Recent",
    no_articles_found: "No Articles Found",
    loading: "Loading...",

    // User
    login: "Login",
    register: "Register",
    logout: "Logout",
    profile: "Profile",
    saved_articles: "Saved Articles",
    
    // Footer
    footer_description: "Your trusted source for latest news and updates from around the world.",
    quick_links: "Quick Links",
    newsletter: "Newsletter",
    newsletter_description: "Subscribe to get latest news updates.",
    email_placeholder: "Enter your email",
    subscribe: "Subscribe",
    rights_reserved: "All rights reserved.",
    
    // Time
    just_now: "Just now",
    minutes_ago: "minutes ago",
    hours_ago: "hours ago",
    days_ago: "days ago",
    weeks_ago: "weeks ago",
    months_ago: "months ago",
    
    // Messages
    no_articles: "No articles found.",
    loading: "Loading...",
    error_loading: "Error loading content.",
    try_again: "Try again",
    no_comments: "No comments yet. Be the first to comment!",

    // Statistics
    monthly_readers: "Monthly Readers",
    articles_published: "Articles Published",
    news_coverage: "News Coverage",
    countries_covered: "Countries Covered",

    // User Authentication
    welcome: "Welcome",
    sign_in: "Sign In",
    sign_up: "Sign Up",
    email: "Email",
    password: "Password",
    confirm_password: "Confirm Password",
    full_name: "Full Name",
    forgot_password: "Forgot Password?",
    remember_me: "Remember Me",
    create_account: "Create Account",
    already_have_account: "Already have an account?",
    dont_have_account: "Don't have an account?",
    logout: "Logout",
    profile: "Profile",
    bookmark: "Bookmark",
    bookmarks: "Bookmarks",

    // About Page
    about_subtitle: "Your trusted source for latest news and updates from around the world",
    our_mission: "Our Mission",
    mission_text: "At NewsPortal, we are committed to delivering accurate, timely, and unbiased news coverage to our readers. Our mission is to keep you informed about the events that matter most, both locally and globally, while maintaining the highest standards of journalistic integrity.",
    our_values: "Our Values",
    integrity: "Integrity",
    integrity_text: "We uphold the highest ethical standards in our reporting",
    accuracy: "Accuracy",
    accuracy_text: "We verify facts and present balanced perspectives",
    diversity: "Diversity",
    diversity_text: "We embrace diverse voices and global perspectives",
    our_team: "Our Team",
    editor_in_chief: "Editor-in-Chief",
    senior_reporter: "Senior Reporter",
    tech_correspondent: "Technology Correspondent",
    international_correspondent: "International Correspondent",
    by_the_numbers: "By the Numbers",
    get_in_touch: "Get in Touch",
    contact_cta_text: "Have a story tip or want to work with us? We'd love to hear from you.",
    contact_us: "Contact Us",

    // Contact Page
    contact_subtitle: "We'd love to hear from you. Send us a message and we'll respond as soon as possible.",
    send_message: "Send us a Message",
    first_name: "First Name",
    last_name: "Last Name",
    subject: "Subject",
    message: "Message",
    your_message: "Your message here...",
    select_subject: "Select a subject",
    general_inquiry: "General Inquiry",
    story_tip: "Story Tip",
    partnership: "Partnership",
    technical_issue: "Technical Issue",
    feedback: "Feedback",
    contact_information: "Contact Information",
    address: "Address",
    phone: "Phone",
    office_hours: "Office Hours",
    office_hours_text: "Monday - Friday: 9:00 AM - 6:00 PM",
    follow_us: "Follow Us",
    frequently_asked: "Frequently Asked Questions",
    faq_submit_story: "How can I submit a story tip?",
    faq_submit_story_answer: "You can submit story tips through our contact form above, selecting \"Story Tip\" as the subject, or email us directly at tips@newsportal.com",
    faq_partnership: "How can I partner with NewsPortal?",
    faq_partnership_answer: "We're always open to partnerships. Please use the contact form with \"Partnership\" as the subject or email partnerships@newsportal.com",
    faq_advertising: "Do you offer advertising opportunities?",
    faq_advertising_answer: "Yes, we offer various advertising options. Contact our advertising team at ads@newsportal.com for more information.",
    faq_corrections: "How do I report an error in an article?",
    faq_corrections_answer: "We take accuracy seriously. Please email corrections@newsportal.com with details about the error and we'll investigate promptly.",

    // Widgets
    weather: "Weather",
    stocks: "Stocks",
    live_news: "Live News",
    live: "LIVE",



    // Notifications
    enable_notifications: "Enable Notifications",
    notification_description: "Stay updated with breaking news and important updates",
    enable: "Enable",
    not_now: "Not Now",

    // Voice Controls
    play_audio: "Play Audio",
    stop_audio: "Stop Audio",

    // Saved Articles
    saved_articles: "Saved Articles",
    saved_articles_description: "Your bookmarked articles and saved stories",
    saved_articles_count: "saved articles",
    no_saved_articles: "No Saved Articles",
    no_saved_articles_description: "You haven't saved any articles yet. Start exploring and bookmark articles you want to read later.",
    browse_articles: "Browse Articles",
    sort_newest: "Newest First",
    sort_oldest: "Oldest First",
    sort_title: "By Title",
    clear_all: "Clear All",

    // Dates
    january: "January",
    february: "February",
    march: "March",
    april: "April",
    may: "May",
    june: "June",
    july: "July",
    august: "August",
    september: "September",
    october: "October",
    november: "November",
    december: "December"
  },
  
  ne: {
    // Navigation
    home: "गृहपृष्ठ",
    categories: "श्रेणीहरू",
    trending: "ट्रेन्डिङ",
    contact: "सम्पर्क",
    about: "हाम्रो बारेमा",
    privacy: "गोपनीयता नीति",
    terms: "सेवाका सर्तहरू",
    
    // Categories
    national: "राष्ट्रिय",
    international: "अन्तर्राष्ट्रिय",
    sports: "खेलकुद",
    technology: "प्रविधि",
    business: "व्यापार",
    entertainment: "मनोरञ्जन",
    
    // Search and Filter
    search_placeholder: "समाचार खोज्नुहोस्...",
    filter_by_date: "मिति अनुसार फिल्टर गर्नुहोस्",
    sort_by: "क्रमबद्ध गर्नुहोस्",
    all_time: "सबै समय",
    today: "आज",
    this_week: "यो हप्ता",
    this_month: "यो महिना",
    latest: "पछिल्लो",
    popular: "लोकप्रिय",
    all: "सबै",
    
    // Content
    breaking: "ब्रेकिङ न्यूज",
    trending_news: "ट्रेन्डिङ समाचार",
    latest_news: "पछिल्लो समाचार",
    featured_news: "विशेष समाचार",
    view_all: "सबै हेर्नुहोस्",
    load_more: "थप लेखहरू लोड गर्नुहोस्",
    read_more: "थप पढ्नुहोस्",
    
    // Article
    article: "लेख",
    author: "लेखक",
    published: "प्रकाशित",
    reading_time: "मिनेट पढाइ",
    share: "साझा गर्नुहोस्",
    tags: "ट्यागहरू",
    related_articles: "सम्बन्धित लेखहरू",
    
    // Comments
    comments: "टिप्पणीहरू",
    leave_comment: "टिप्पणी छोड्नुहोस्",
    your_name: "तपाईंको नाम",
    your_email: "तपाईंको इमेल",
    your_comment: "तपाईंको टिप्पणी",
    post_comment: "टिप्पणी पोस्ट गर्नुहोस्",
    
    // User
    login: "लगइन",
    register: "दर्ता गर्नुहोस्",
    logout: "लगआउट",
    profile: "प्रोफाइल",
    bookmark: "बुकमार्क",
    bookmarks: "बुकमार्कहरू",
    saved_articles: "सुरक्षित लेखहरू",
    
    // Footer
    footer_description: "संसारभरका पछिल्लो समाचार र अपडेटहरूको लागि तपाईंको भरपर्दो स्रोत।",
    quick_links: "द्रुत लिङ्कहरू",
    newsletter: "न्यूजलेटर",
    newsletter_description: "पछिल्लो समाचार अपडेटहरू प्राप्त गर्न सब्स्क्राइब गर्नुहोस्।",
    email_placeholder: "तपाईंको इमेल प्रविष्ट गर्नुहोस्",
    subscribe: "सब्स्क्राइब गर्नुहोस्",
    rights_reserved: "सबै अधिकार सुरक्षित।",
    
    // Time
    just_now: "भर्खरै",
    minutes_ago: "मिनेट अगाडि",
    hours_ago: "घण्टा अगाडि",
    days_ago: "दिन अगाडि",
    weeks_ago: "हप्ता अगाडि",
    months_ago: "महिना अगाडि",
    
    // Messages
    no_articles: "कुनै लेख फेला परेन।",
    loading: "लोड हुँदै...",
    error_loading: "सामग्री लोड गर्न त्रुटि।",
    try_again: "फेरि प्रयास गर्नुहोस्",
    no_comments: "अहिलेसम्म कुनै टिप्पणी छैन। पहिलो टिप्पणी गर्नुहोस्!",

    // Statistics
    monthly_readers: "मासिक पाठकहरू",
    articles_published: "प्रकाशित लेखहरू",
    news_coverage: "समाचार कभरेज",
    countries_covered: "कभर गरिएका देशहरू",

    // User Authentication
    welcome: "स्वागतम्",
    sign_in: "साइन इन",
    sign_up: "साइन अप",
    email: "इमेल",
    password: "पासवर्ड",
    confirm_password: "पासवर्ड पुष्टि गर्नुहोस्",
    full_name: "पूरा नाम",
    forgot_password: "पासवर्ड बिर्सनुभयो?",
    remember_me: "मलाई सम्झनुहोस्",
    create_account: "खाता सिर्जना गर्नुहोस्",
    already_have_account: "पहिले नै खाता छ?",
    dont_have_account: "खाता छैन?",
    logout: "लगआउट",
    profile: "प्रोफाइल",

    // About Page
    about_subtitle: "संसारभरका पछिल्लो समाचार र अपडेटहरूको लागि तपाईंको भरपर्दो स्रोत",
    our_mission: "हाम्रो मिशन",
    mission_text: "न्यूजपोर्टलमा, हामी हाम्रा पाठकहरूलाई सटीक, समयमै र निष्पक्ष समाचार कभरेज प्रदान गर्न प्रतिबद्ध छौं। हाम्रो मिशन भनेको पत्रकारिताको उच्चतम मापदण्डहरू कायम राख्दै स्थानीय र विश्वव्यापी रूपमा सबैभन्दा महत्त्वपूर्ण घटनाहरूको बारेमा तपाईंलाई जानकारी दिनु हो।",
    our_values: "हाम्रा मूल्यहरू",
    integrity: "इमानदारी",
    integrity_text: "हामी हाम्रो रिपोर्टिङमा उच्चतम नैतिक मापदण्डहरू कायम राख्छौं",
    accuracy: "सटीकता",
    accuracy_text: "हामी तथ्यहरू प्रमाणित गर्छौं र सन्तुलित दृष्टिकोण प्रस्तुत गर्छौं",
    diversity: "विविधता",
    diversity_text: "हामी विविध आवाजहरू र विश्वव्यापी दृष्टिकोणहरूलाई अँगाल्छौं",
    our_team: "हाम्रो टोली",
    editor_in_chief: "मुख्य सम्पादक",
    senior_reporter: "वरिष्ठ रिपोर्टर",
    tech_correspondent: "प्रविधि संवाददाता",
    international_correspondent: "अन्तर्राष्ट्रिय संवाददाता",
    by_the_numbers: "संख्याको आधारमा",
    get_in_touch: "सम्पर्कमा रहनुहोस्",
    contact_cta_text: "तपाईंसँग कुनै समाचार टिप छ वा हामीसँग काम गर्न चाहनुहुन्छ? हामी तपाईंबाट सुन्न चाहन्छौं।",
    contact_us: "हामीलाई सम्पर्क गर्नुहोस्",

    // Trending Page
    trending_description: "अहिले ट्रेन्डिङमा रहेका सबैभन्दा लोकप्रिय र चर्चित समाचारहरू पत्ता लगाउनुहोस्",
    trending_articles: "ट्रेन्डिङ लेखहरू",
    total_views: "कुल हेराइ",
    filter_by_category: "श्रेणी अनुसार फिल्टर गर्नुहोस्",
    all_categories: "सबै श्रेणीहरू",
    sort_by: "क्रमबद्ध गर्नुहोस्",
    most_trending: "सबैभन्दा ट्रेन्डिङ",
    most_viewed: "सबैभन्दा हेरिएको",
    most_liked: "सबैभन्दा मन पराइएको",
    most_recent: "सबैभन्दा भर्खरको",
    no_articles_found: "कुनै लेखहरू फेला परेनन्",
    loading: "लोड हुँदैछ...",

    // Contact Page
    contact_subtitle: "हामी तपाईंबाट सुन्न चाहन्छौं। हामीलाई सन्देश पठाउनुहोस् र हामी सकेसम्म चाँडो जवाफ दिनेछौं।",
    send_message: "हामीलाई सन्देश पठाउनुहोस्",
    first_name: "पहिलो नाम",
    last_name: "अन्तिम नाम",
    subject: "विषय",
    message: "सन्देश",
    your_message: "तपाईंको सन्देश यहाँ...",
    select_subject: "विषय छान्नुहोस्",
    general_inquiry: "सामान्य सोधपुछ",
    story_tip: "समाचार टिप",
    partnership: "साझेदारी",
    technical_issue: "प्राविधिक समस्या",
    feedback: "प्रतिक्रिया",
    contact_information: "सम्पर्क जानकारी",
    address: "ठेगाना",
    phone: "फोन",
    office_hours: "कार्यालय समय",
    office_hours_text: "सोमबार - शुक्रबार: बिहान ९:०० - साँझ ६:००",
    follow_us: "हामीलाई फलो गर्नुहोस्",
    frequently_asked: "बारम्बार सोधिने प्रश्नहरू",
    faq_submit_story: "म कसरी समाचार टिप पेश गर्न सक्छु?",
    faq_submit_story_answer: "तपाईं माथिको सम्पर्क फारम मार्फत \"समाचार टिप\" विषय छानेर वा सिधै tips@newsportal.com मा इमेल गरेर समाचार टिप पेश गर्न सक्नुहुन्छ",
    faq_partnership: "म न्यूजपोर्टलसँग कसरी साझेदारी गर्न सक्छु?",
    faq_partnership_answer: "हामी सधैं साझेदारीका लागि खुला छौं। कृपया \"साझेदारी\" विषयसहित सम्पर्क फारम प्रयोग गर्नुहोस् वा partnerships@newsportal.com मा इमेल गर्नुहोस्",
    faq_advertising: "के तपाईं विज्ञापनका अवसरहरू प्रदान गर्नुहुन्छ?",
    faq_advertising_answer: "हो, हामी विभिन्न विज्ञापन विकल्पहरू प्रदान गर्छौं। थप जानकारीका लागि हाम्रो विज्ञापन टोलीलाई ads@newsportal.com मा सम्पर्क गर्नुहोस्।",
    faq_corrections: "म लेखमा त्रुटि कसरी रिपोर्ट गर्न सक्छु?",
    faq_corrections_answer: "हामी सटीकतालाई गम्भीरताका साथ लिन्छौं। कृपया त्रुटिको विवरणसहित corrections@newsportal.com मा इमेल गर्नुहोस् र हामी तुरुन्त अनुसन्धान गर्नेछौं।",

    // Widgets
    weather: "मौसम",
    stocks: "शेयर बजार",
    live_news: "प्रत्यक्ष समाचार",
    live: "प्रत्यक्ष",



    // Notifications
    enable_notifications: "सूचनाहरू सक्षम गर्नुहोस्",
    notification_description: "ब्रेकिङ न्यूज र महत्वपूर्ण अपडेटहरूसँग अपडेट रहनुहोस्",
    enable: "सक्षम गर्नुहोस्",
    not_now: "अहिले होइन",

    // Voice Controls
    play_audio: "अडियो प्ले गर्नुहोस्",
    stop_audio: "अडियो रोक्नुहोस्",

    // Saved Articles
    saved_articles: "सुरक्षित लेखहरू",
    saved_articles_description: "तपाईंका बुकमार्क गरिएका लेखहरू र सुरक्षित कथाहरू",
    saved_articles_count: "सुरक्षित लेखहरू",
    no_saved_articles: "कुनै सुरक्षित लेखहरू छैनन्",
    no_saved_articles_description: "तपाईंले अझै कुनै लेखहरू सुरक्षित गर्नुभएको छैन। अन्वेषण सुरु गर्नुहोस् र पछि पढ्न चाहनुभएका लेखहरू बुकमार्क गर्नुहोस्।",
    browse_articles: "लेखहरू ब्राउज गर्नुहोस्",
    sort_newest: "नयाँ पहिले",
    sort_oldest: "पुरानो पहिले",
    sort_title: "शीर्षक अनुसार",
    clear_all: "सबै हटाउनुहोस्",

    // Dates
    january: "जनवरी",
    february: "फेब्रुअरी",
    march: "मार्च",
    april: "अप्रिल",
    may: "मे",
    june: "जुन",
    july: "जुलाई",
    august: "अगस्त",
    september: "सेप्टेम्बर",
    october: "अक्टोबर",
    november: "नोभेम्बर",
    december: "डिसेम्बर"
  }
};

// Current language state
let currentLanguage = localStorage.getItem('newsportal-language') || 'en';

// Language management functions
const LanguageManager = {
  // Initialize language system
  init() {
    this.setLanguage(currentLanguage);
    this.bindEvents();
  },
  
  // Set language and update UI
  setLanguage(lang) {
    if (!translations[lang]) {
      console.warn(`Language ${lang} not supported, falling back to English`);
      lang = 'en';
    }
    
    currentLanguage = lang;
    localStorage.setItem('newsportal-language', lang);
    
    // Update HTML lang attribute
    document.documentElement.lang = lang;
    
    // Update body class for font family
    document.body.classList.toggle('nepali-text', lang === 'ne');
    
    // Update all translatable elements
    this.updateTranslations();
    
    // Update language toggle button
    this.updateLanguageToggle();
    
    // Trigger custom event for other components
    document.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: lang } }));
  },
  
  // Update all elements with translation attributes
  updateTranslations() {
    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(element => {
      const key = element.getAttribute('data-translate');
      const translation = this.getTranslation(key);
      if (translation) {
        element.textContent = translation;
      }
    });
    
    // Update placeholder texts
    const placeholderElements = document.querySelectorAll('[data-translate-placeholder]');
    placeholderElements.forEach(element => {
      const key = element.getAttribute('data-translate-placeholder');
      const translation = this.getTranslation(key);
      if (translation) {
        element.placeholder = translation;
      }
    });
  },
  
  // Get translation for a key
  getTranslation(key) {
    return translations[currentLanguage]?.[key] || translations.en[key] || key;
  },
  
  // Update language toggle button
  updateLanguageToggle() {
    const langToggle = document.getElementById('langToggle');
    const langText = langToggle?.querySelector('.lang-text');

    if (langText) {
      langText.textContent = currentLanguage.toUpperCase();

      // Add active state for Nepali language
      if (currentLanguage === 'ne') {
        langToggle.classList.add('active');
      } else {
        langToggle.classList.remove('active');
      }
    }
  },
  
  // Bind event listeners
  bindEvents() {
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
      langToggle.addEventListener('click', () => {
        const newLang = currentLanguage === 'en' ? 'ne' : 'en';
        this.setLanguage(newLang);
      });
    }
  },
  
  // Get current language
  getCurrentLanguage() {
    return currentLanguage;
  },
  
  // Format date according to current language
  formatDate(date, format = 'full') {
    const dateObj = new Date(date);
    
    if (currentLanguage === 'ne') {
      // Nepali date formatting
      const months = [
        'जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन',
        'जुलाई', 'अगस्त', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'
      ];
      
      const day = dateObj.getDate();
      const month = months[dateObj.getMonth()];
      const year = dateObj.getFullYear();
      
      if (format === 'short') {
        return `${month} ${day}`;
      }
      return `${month} ${day}, ${year}`;
    } else {
      // English date formatting
      if (format === 'short') {
        return dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
      }
      return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  },
  
  // Format relative time (e.g., "2 hours ago")
  formatRelativeTime(date) {
    const now = new Date();
    const diffMs = now - new Date(date);
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);
    
    if (diffMins < 1) {
      return this.getTranslation('just_now');
    } else if (diffMins < 60) {
      return `${diffMins} ${this.getTranslation('minutes_ago')}`;
    } else if (diffHours < 24) {
      return `${diffHours} ${this.getTranslation('hours_ago')}`;
    } else if (diffDays < 7) {
      return `${diffDays} ${this.getTranslation('days_ago')}`;
    } else if (diffWeeks < 4) {
      return `${diffWeeks} ${this.getTranslation('weeks_ago')}`;
    } else {
      return `${diffMonths} ${this.getTranslation('months_ago')}`;
    }
  },
  
  // Get reading time text
  getReadingTimeText(minutes) {
    return `${minutes} ${this.getTranslation('reading_time')}`;
  }
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  LanguageManager.init();
});

// Export for use in other modules
window.LanguageManager = LanguageManager;
window.translations = translations;
