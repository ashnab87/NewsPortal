const fs = require('fs');
const path = require('path');

const sprintFiles = {
  "Sprint 1: Authentication": [
    "backend/routes/auth.js",
    "backend/middleware/auth.js"
  ],
  "Sprint 2: Category Browsing and Article Viewing": [
    "backend/routes/articles.js",
    "backend/routes/categories.js"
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
  ],
  "Database Configuration": [
    "backend/config/database.js"
  ]
};

let output = "# Complete Project Source Code by Sprint\n\n";
output += "This document contains the complete source code for the News Portal project, organized for your university report.\n\n";

for (const [sprint, files] of Object.entries(sprintFiles)) {
  output += `## ${sprint}\n\n`;
  if (files.length === 0) {
    output += `*(Note: The logic for this sprint is handled directly within the Frontend Application files listed below)*\n\n`;
  }
  for (const file of files) {
    const filePath = path.join(__dirname, file);
    try {
      const code = fs.readFileSync(filePath, 'utf8');
      output += `### File Path: \`${file}\`\n\n`;
      // Determine syntax highlighting based on extension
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
console.log("Successfully created University_Report_Code.md");
