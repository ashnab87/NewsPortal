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
  { match: "if (mode === 'register') {", replace: "{/* Sprint 1: Authentication - Renders the registration form with validation fields */}\n      if (mode === 'register') {" },
  { match: "const submit = async e => {", replace: "const submit = async e => {\n    // Sprint 1: Authentication - Validates email and checks if password meets minimum length requirements" },
  { match: "if (mode === 'login') {", replace: "{/* Sprint 1: Authentication - Renders the secure login form capturing email and password */}\n      if (mode === 'login') {" },
  { match: "if (data?.isLocked) {", replace: "// Sprint 1: Authentication - Security feature: Displays lockout message after 5 failed login attempts\n      if (data?.isLocked) {" },
  { match: "if (mode === 'forgot') {", replace: "{/* Sprint 1: Authentication - Renders the forgot password form to request an OTP */}\n      if (mode === 'forgot') {" },
  { match: "if (mode === 'verify') {", replace: "{/* Sprint 1: Authentication - OTP verification screen for password resets */}\n      if (mode === 'verify') {" },
  { match: "transporter.sendMail(", replace: "// Sprint 1: Authentication - Sends a welcome email or OTP to the user upon registration\n      transporter.sendMail(" },
  { match: "await bcrypt.compare(password, user.password)", replace: "// Sprint 1: Authentication - Compares the hashed password and triggers a 401 error if credentials are invalid\n    const isValidPassword = await bcrypt.compare(password, user.password)" },
  
  // Sprint 2
  { match: "api.get('/articles')", replace: "// Sprint 2: Category Browsing - Fetches all active articles to populate the homepage feed\n      api.get('/articles')" },
  { match: "const filteredLocal = activecat === 'all'", replace: "// Sprint 2: Category Browsing - Client-side logic to filter articles based on the selected category\n  const filteredLocal = activecat === 'all'" },
  { match: "<div className=\"pagination\">", replace: "{/* Sprint 2: Article Viewing - Generates pagination controls at the bottom of the article list */}\n          <div className=\"pagination\">" },
  { match: "dangerouslySetInnerHTML={{ __html: article.content }}", replace: "/* Sprint 2: Article Viewing - Safely renders the rich HTML content of the specific article */\n                dangerouslySetInnerHTML={{ __html: article.content }}" },
  { match: "const calculateReadingTime =", replace: "// Sprint 2: Article Viewing - Algorithm to calculate estimated reading time based on word count\n  const calculateReadingTime =" },
  { match: "@media (max-width: 768px)", replace: "/* Sprint 2: Category Browsing - Responsive CSS rules for mobile homepage and hamburger menu */\n@media (max-width: 768px)" },

  // Sprint 3
  { match: "<form onSubmit={doSearch}", replace: "{/* Sprint 3: Full-Text Search - Search bar form situated in the navigation header */}\n          <form onSubmit={doSearch}" },
  { match: "function BrowsePage() {", replace: "// Sprint 3: Full-Text Search - Renders the search results page showing matching articles\nfunction BrowsePage() {" },
  { match: "function HighlightText(", replace: "// Sprint 3: Full-Text Search - Utility function that highlights the matched search keyword in yellow\nfunction HighlightText(" },
  { match: "if (!q.trim())", replace: "// Sprint 3: Full-Text Search - Validation to show an error message if the search input is empty\n    if (!q.trim())" },

  // Sprint 4
  { match: "function BookmarkButton(", replace: "// Sprint 4: Bookmarking - Component that manages the heart icon (outline vs filled) state\nfunction BookmarkButton(" },
  { match: "showBMarkToast(", replace: "// Sprint 4: Bookmarking - Triggers a success toast notification when an article is saved\n        showBMarkToast(" },
  { match: "function BookmarksPage(", replace: "// Sprint 4: Bookmarking - Page that renders the list of all articles saved to local storage\nfunction BookmarksPage(" },
  { match: "removeBookmark(b.id)", replace: "{/* Sprint 4: Bookmarking - Action button to remove a specific article from the saved list */}\n                            removeBookmark(b.id)" },

  // Sprint 5
  { match: "const submitComment =", replace: "// Sprint 5: Commenting - Handles user submission of a new comment and sends it for moderation\n  const submitComment =" },
  { match: "!c.isApproved && <span", replace: "{/* Sprint 5: Commenting - Displays a 'Pending approval' badge until an admin approves it */}\n                    {!c.isApproved && <span" },
  { match: "page === 'comments' &&", replace: "{/* Sprint 5: Moderation - Admin dashboard queue allowing approval or rejection of comments */}\n        {page === 'comments' &&" },

  // Sprint 6
  { match: "className=\"nav-sidebar\"", replace: "{/* Sprint 6: Admin Dashboard - Sidebar navigation strictly visible to admin and editor roles */}\n      <div className=\"nav-sidebar\"" },
  { match: "const saveArt =", replace: "// Sprint 6: Editor Tools - Rich text form logic allowing editors to save articles as drafts\n  const saveArt =" },
  { match: "page === 'users' &&", replace: "{/* Sprint 6: Admin Dashboard - Management table allowing admins to deactivate or change user roles */}\n        {page === 'users' &&" },
  { match: "page === 'categories' &&", replace: "{/* Sprint 6: Admin Dashboard - Form to add, edit, or delete article categories */}\n        {page === 'categories' &&" },
  { match: "page === 'overview' &&", replace: "{/* Sprint 6: Admin Dashboard - Analytics view displaying charts for views and user registrations */}\n        {page === 'overview' &&" },

  // Sprint 7
  { match: "page === 'moderation' &&", replace: "{/* Sprint 7: External API Integration - Moderation queue showing pending API-fetched articles */}\n        {page === 'moderation' &&" },
  { match: "onClick={forceSync}", replace: "{/* Sprint 7: External API Integration - Manual sync button to trigger external news fetching */}\n                  <button onClick={forceSync}" },
  { match: "cron.schedule('0", replace: "// Sprint 7: External API Integration - Background cron job executing automated sync every 6 hours\ncron.schedule('0" }
];

let output = "# Complete Project Source Code by Sprint\n\n";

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
console.log("Successfully updated University_Report_Code.md with academic comments.");
