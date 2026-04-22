# NewsPortal - Professional Bilingual News Website

A modern, responsive news portal built with HTML, CSS, and JavaScript featuring English/Nepali language support, dark/light themes, and professional UI/UX design.

## 🌟 Features

### Core Features
- **Responsive Design**: Mobile-first approach with tablet and desktop optimization
- **Bilingual Support**: Complete English/Nepali language switching
- **Dark/Light Mode**: Professional theme toggle with smooth transitions
- **Breaking News Ticker**: Auto-updating headline strip
- **Category-wise News**: National, International, Sports, Technology, Business, Entertainment
- **Smart Search**: Keyword and category-based filtering with real-time results
- **Article Pages**: Detailed articles with author info, social sharing, and comments
- **Professional UI/UX**: Modern design with smooth animations and interactions

### Advanced Features
- **Date-based Filtering**: Today, This Week, This Month options
- **Trending Articles**: Popular and trending news highlighting
- **Social Sharing**: Facebook, Twitter, LinkedIn, WhatsApp integration
- **Comments System**: User engagement with comment functionality
- **Newsletter Subscription**: Email subscription for updates
- **Performance Optimized**: Lazy loading, smooth animations, SEO-friendly
- **Accessibility**: WCAG compliant with keyboard navigation support

## 🚀 Quick Start

1. **Clone or Download** the project files
2. **Serve the files** using any local server:
   ```bash
   # Using Node.js serve
   npx serve . -p 8000
   
   # Using Python
   python -m http.server 8000
   
   # Using PHP
   php -S localhost:8000
   ```
3. **Open your browser** and navigate to `http://localhost:8000`

## 📁 Project Structure

```
newsportal/
├── index.html              # Home page
├── article.html            # Article detail page
├── category.html           # Category listing page
├── assets/
│   ├── css/
│   │   ├── main.css        # Core styles and design system
│   │   ├── components.css  # Component-specific styles
│   │   ├── responsive.css  # Responsive design rules
│   │   └── article.css     # Article page specific styles
│   ├── js/
│   │   ├── main.js         # Main application logic
│   │   ├── translations.js # Language system
│   │   ├── data.js         # Sample news data
│   │   ├── article.js      # Article page functionality
│   │   └── category.js     # Category page functionality
│   └── images/
│       └── default-avatar.svg # Default author avatar
└── README.md               # This file
```

## 🎨 Design System

### Color Scheme
- **Primary**: Blue (#2563eb) - Professional and trustworthy
- **Secondary**: Slate (#64748b) - Modern and clean
- **Accent**: Amber (#f59e0b) - Attention-grabbing highlights
- **Success**: Emerald (#10b981) - Positive actions
- **Warning**: Amber (#f59e0b) - Important notices
- **Error**: Red (#ef4444) - Error states

### Typography
- **Primary Font**: Inter - Modern, readable sans-serif
- **Nepali Font**: Noto Sans Devanagari - Proper Nepali script support
- **Font Sizes**: Responsive scale from 0.75rem to 3rem

### Spacing & Layout
- **Container**: Max-width 1200px with responsive padding
- **Grid System**: CSS Grid with auto-fit columns
- **Spacing Scale**: 0.25rem to 5rem increments
- **Border Radius**: 0.25rem to 1rem for modern look

## 🌐 Language Support

### English/Nepali Toggle
- Complete UI translation system
- Dynamic content switching
- Proper font family handling for Nepali text
- Date and time formatting for both languages
- URL parameter support for language persistence

### Adding New Languages
1. Add translations to `assets/js/translations.js`
2. Update the language toggle logic
3. Add appropriate font families in CSS

## 🎯 Key Components

### Navigation System
- Responsive navigation with mobile hamburger menu
- Category dropdown with smooth animations
- Search functionality with real-time results
- Theme and language toggles
- User menu for authentication features

### News Display
- **Featured Article**: Hero section with overlay content
- **Trending News**: Highlighted popular articles
- **Latest News**: Grid layout with filtering options
- **Category Pages**: Dedicated pages for each news category

### Article Features
- **Rich Content**: Full article display with proper typography
- **Author Information**: Profile with avatar and credentials
- **Social Sharing**: Multiple platform integration
- **Comments System**: User engagement functionality
- **Related Articles**: Contextual content suggestions

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 640px - Single column layout
- **Tablet**: 640px - 1024px - Two column layout
- **Desktop**: > 1024px - Multi-column layout
- **Large Desktop**: > 1280px - Optimized spacing

### Mobile Features
- Touch-friendly interface
- Optimized typography for small screens
- Collapsible navigation menu
- Swipe-friendly article cards

## ⚡ Performance Features

### Optimization
- **Lazy Loading**: Images load as needed
- **CSS Variables**: Efficient theme switching
- **Minimal JavaScript**: Vanilla JS for better performance
- **Optimized Assets**: Compressed and efficient code

### SEO Features
- Semantic HTML structure
- Meta tags for social sharing
- Proper heading hierarchy
- Alt text for all images

## 🛠️ Customization

### Adding New Articles
1. Edit `assets/js/data.js`
2. Add article objects with English/Nepali content
3. Include proper metadata (author, date, category, etc.)

### Styling Changes
1. Modify CSS variables in `assets/css/main.css`
2. Update component styles in `assets/css/components.css`
3. Adjust responsive rules in `assets/css/responsive.css`

### Adding New Categories
1. Update navigation in HTML files
2. Add translations in `assets/js/translations.js`
3. Include category logic in JavaScript files

## 🔧 Browser Support

- **Modern Browsers**: Chrome 60+, Firefox 60+, Safari 12+, Edge 79+
- **Mobile Browsers**: iOS Safari 12+, Chrome Mobile 60+
- **Features**: CSS Grid, Flexbox, ES6 JavaScript, CSS Variables

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For questions or support, please open an issue in the repository or contact the development team.

---

**NewsPortal** - Your trusted source for latest news and updates from around the world.
