const fs = require('fs');
const path = require('path');

const sprintFiles = {
  "Sprint 1: Authentication": [
    "backend/routes/auth.js",
    "backend/middleware/auth.js"
  ],
  "Sprint 2: Category Browsing and Article Viewing": [
    "backend/routes/articles.js"
  ],
  "Sprint 3: Full-Text Search": [],
  "Sprint 4: Bookmarking and Saving Articles": [],
  "Sprint 5: Commenting and Moderation": [
    "backend/routes/comments.js"
  ],
  "Sprint 6: Admin Dashboard and Editor Tools": [
    "backend/routes/users.js",
    "backend/routes/analytics.js"
  ],
  "Sprint 7: External API Integration, Fallback, and Final Polish": [
    "backend/routes/external-api.js",
    "backend/routes/notifications.js",
    "backend/server.js"
  ],
  "Frontend Application (Covers all UI Sprints)": [
    "client/src/App.jsx",
    "client/src/index.css"
  ]
};

const replacements = [
  // Sprint 1
  { match: "if (mode === 'register') {", replace: "/* 📸 SCREENSHOT HERE: register_page.png - Registration form with fields */\n      if (mode === 'register') {" },
  { match: "const submit = async e => {", replace: "const submit = async e => {\n    /* 📸 SCREENSHOT HERE: register_validation_error.png - Error message when email is invalid */" },
  { match: "if (mode === 'login') {", replace: "/* 📸 SCREENSHOT HERE: login_page.png - Login form with Email and Password fields */\n      if (mode === 'login') {" },
  { match: "if (data?.isLocked) {", replace: "/* 📸 SCREENSHOT HERE: login_lockout.png - Message after 5 failed login attempts */\n      if (data?.isLocked) {" },
  { match: "if (mode === 'forgot') {", replace: "/* 📸 SCREENSHOT HERE: forgot_password_page.png - Forgot password form */\n      if (mode === 'forgot') {" },
  { match: "if (mode === 'verify') {", replace: "/* 📸 SCREENSHOT HERE: otp_entry.png - OTP verification screen */\n      if (mode === 'verify') {" },
  { match: "transporter.sendMail(", replace: "/* 📸 SCREENSHOT HERE: welcome_email.png - Welcome email received after registration */\n      transporter.sendMail(" },
  { match: "await bcrypt.compare(password, user.password)", replace: "/* 📸 SCREENSHOT HERE: login_error.png - Error message for invalid credentials */\n    const isValidPassword = await bcrypt.compare(password, user.password)" },
  
  // Sprint 2
  { match: "api.get('/articles')", replace: "/* 📸 SCREENSHOT HERE: homepage.png - Full homepage with hero section */\n      api.get('/articles')" },
  { match: "const filteredLocal = activecat === 'all'", replace: "/* 📸 SCREENSHOT HERE: category_technology.png - Technology category page */\n  const filteredLocal = activecat === 'all'" },
  { match: "<div className=\"pagination\">", replace: "{/* 📸 SCREENSHOT HERE: pagination.png - Pagination controls */}\n          <div className=\"pagination\">" },
  { match: "dangerouslySetInnerHTML={{ __html: article.content }}", replace: "/* 📸 SCREENSHOT HERE: article_detail.png - Article detail page with content */\n                dangerouslySetInnerHTML={{ __html: article.content }}" },
  { match: "const calculateReadingTime =", replace: "/* 📸 SCREENSHOT HERE: estimated_reading_time.png - Estimated reading time displayed */\n  const calculateReadingTime =" },
  { match: "@media (max-width: 768px)", replace: "/* 📸 SCREENSHOT HERE: mobile_homepage.png & mobile_article.png - Homepage on mobile device */\n@media (max-width: 768px)" },

  // Sprint 3
  { match: "<form onSubmit={doSearch}", replace: "{/* 📸 SCREENSHOT HERE: search_bar.png - Search bar in navigation bar */}\n          <form onSubmit={doSearch}" },
  { match: "function BrowsePage() {", replace: "/* 📸 SCREENSHOT HERE: search_results.png - Search results page showing articles */\nfunction BrowsePage() {" },
  { match: "function HighlightText(", replace: "/* 📸 SCREENSHOT HERE: search_highlight.png - Search term highlighted in yellow */\nfunction HighlightText(" },
  { match: "if (!q.trim())", replace: "/* 📸 SCREENSHOT HERE: search_empty.png - Error message when search is submitted empty */\n    if (!q.trim())" },

  // Sprint 4
  { match: "function BookmarkButton(", replace: "/* 📸 SCREENSHOT HERE: bookmark_icon_outline.png & bookmark_icon_filled.png - Heart icon on article card */\nfunction BookmarkButton(" },
  { match: "showBMarkToast(", replace: "/* 📸 SCREENSHOT HERE: bookmark_success_toast.png - Success message Article saved */\n        showBMarkToast(" },
  { match: "function BookmarksPage(", replace: "/* 📸 SCREENSHOT HERE: saved_articles_page.png - Saved Articles page */\nfunction BookmarksPage(" },
  { match: "removeBookmark(b.id)", replace: "/* 📸 SCREENSHOT HERE: remove_bookmark.png & bookmark_removed.png - Remove button on a bookmarked article */\n                            removeBookmark(b.id)" },

  // Sprint 5
  { match: "const submitComment =", replace: "/* 📸 SCREENSHOT HERE: comment_section.png & add_comment.png - Comment section below article */\n  const submitComment =" },
  { match: "!c.isApproved && <span", replace: "{/* 📸 SCREENSHOT HERE: pending_approval_badge.png - Comment shown with Pending approval badge */}\n                    {!c.isApproved && <span" },
  { match: "page === 'comments' &&", replace: "{/* 📸 SCREENSHOT HERE: admin_comment_moderation.png & comment_approved.png - Admin comment moderation */}\n        {page === 'comments' &&" },

  // Sprint 6
  { match: "className=\"nav-sidebar\"", replace: "{/* 📸 SCREENSHOT HERE: admin_dashboard.png & editor_dashboard.png - Admin dashboard sidebar */}\n      <div className=\"nav-sidebar\"" },
  { match: "const saveArt =", replace: "/* 📸 SCREENSHOT HERE: article_creation_form.png & draft_saved.png - Article creation form */\n  const saveArt =" },
  { match: "page === 'users' &&", replace: "{/* 📸 SCREENSHOT HERE: user_management.png & role_change.png - Admin user management */}\n        {page === 'users' &&" },
  { match: "page === 'categories' &&", replace: "{/* 📸 SCREENSHOT HERE: category_management.png - Admin category management */}\n        {page === 'categories' &&" },
  { match: "page === 'overview' &&", replace: "{/* 📸 SCREENSHOT HERE: analytics_dashboard.png - Analytics dashboard */}\n        {page === 'overview' &&" },

  // Sprint 7
  { match: "page === 'moderation' &&", replace: "{/* 📸 SCREENSHOT HERE: api_moderation_queue.png & approve_api_article.png - Admin moderation queue showing API */}\n        {page === 'moderation' &&" },
  { match: "onClick={forceSync}", replace: "{/* 📸 SCREENSHOT HERE: manual_sync_button.png - Manual sync button in admin dashboard */}\n                  <button onClick={forceSync}" },
  { match: "cron.schedule('0", replace: "/* 📸 SCREENSHOT HERE: Automated background fetching logic */\ncron.schedule('0" }
];

let output = "# Complete Project Source Code by Sprint (WITH SCREENSHOT LOCATIONS)\n\n";
output += "This document contains the complete source code for the News Portal project.\n";
output += "I have injected 📸 SCREENSHOT HERE comments exactly where you should take screenshots for your report.\n\n";

for (const [sprint, files] of Object.entries(sprintFiles)) {
  output += `## ${sprint}\n\n`;
  if (files.length === 0) {
    output += `*(Note: The logic for this sprint is handled directly within the Frontend Application files listed below)*\n\n`;
  }
  for (const file of files) {
    const filePath = path.join(__dirname, file);
    try {
      let code = fs.readFileSync(filePath, 'utf8');
      
      // Inject comments
      replacements.forEach(r => {
        if (code.includes(r.match.split('\\n')[0].trim() || r.match)) {
          code = code.replace(r.match, r.replace);
        }
      });

      output += `### File Path: \`${file}\`\n\n`;
      const ext = file.endsWith('.css') ? 'css' : 'javascript';
      output += "```" + ext + "\n";
      output += code;
      output += "\n```\n\n";
    } catch(e) {
       output += `### File Path: \`${file}\`\n\n*(File content could not be read)*\n\n`;
    }
  }
}

fs.writeFileSync(path.join(__dirname, 'University_Report_Code.md'), output);
console.log("Successfully updated University_Report_Code.md with screenshot comments.");
