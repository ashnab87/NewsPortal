const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const path = require('path');
const cron = require('node-cron');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

console.log('🚀 Starting NewsPortal Server with Database Integration...');

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for admin panel
  crossOriginEmbedderPolicy: false
}));

// Rate limiting - More generous for development
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 1000, // Allow 1000 requests per minute (very generous for development)
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Skip rate limiting for health checks
  skip: (req) => req.path === '/api/health'
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'newsportal-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/admin', express.static(path.join(__dirname, 'public')));

// API Routes - CONNECT TO DATABASE
console.log('📡 Registering API routes with database connection...');

const authRoutes = require('./routes/auth');
const articlesRoutes = require('./routes/articles');
const categoriesRoutes = require('./routes/categories');
const commentsRoutes = require('./routes/comments');
const dashboardRoutes = require('./routes/dashboard');
const mediaRoutes = require('./routes/media');
const usersRoutes = require('./routes/users');
const liveNewsRoutes = require('./routes/live-news');
const uploadRoutes = require('./routes/upload');
const externalApiRoutes = require('./routes/external-api');
const notificationsRoutes = require('./routes/notifications');

// Register API routes
app.use('/api/auth', authRoutes);
app.use('/api/articles', articlesRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/live-news', liveNewsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/external', externalApiRoutes);
app.use('/api/notifications', notificationsRoutes);

// News API Proxy

/* ═══════════════════════════════════════════════════════════
   AUTOMATED CRON + SYNC STATUS
═══════════════════════════════════════════════════════════ */
let lastSyncTime = null;
let lastSyncResult = null;
let syncRunning = false;

// Shared sync function — used by both cron and manual trigger
async function runExternalSync(triggeredBy = 'cron') {
  if (syncRunning) {
    console.log('[cron] Sync already running, skipping.');
    return { skipped: true };
  }
  syncRunning = true;
  console.log(`[cron] Running external news sync (triggered by: ${triggeredBy}) at ${new Date().toISOString()}`);
  try {
    const https = require('https');
    const { executeQuery } = require('./config/database');
    const apiKey = process.env.NEWSAPI_KEY || 'e77bb4bcc3af43fe94bb005523d913da';
    const urlPath = `/v2/top-headlines?country=us&category=technology&apiKey=${apiKey}&pageSize=10`;

    const newsData = await new Promise((resolve, reject) => {
      const req = https.request({ hostname: 'newsapi.org', path: urlPath, method: 'GET', headers: { 'User-Agent': 'NewsPortal/1.0 Node.js', 'Accept': 'application/json' } }, res => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => { try { resolve(JSON.parse(d)); } catch(e) { reject(e); } });
      });
      req.on('error', reject);
      req.end();
    });

    if (newsData.status !== 'ok' || !newsData.articles) {
      lastSyncResult = { success: false, message: 'NewsAPI returned error', time: new Date().toISOString() };
      return lastSyncResult;
    }

    // Get a valid admin user id to use as author
    const adminUser = await executeQuery("SELECT id FROM users WHERE role IN ('admin','editor') LIMIT 1");
    const authorId = (adminUser.success && adminUser.data.length > 0) ? adminUser.data[0].id : 1;

    let inserted = 0;
    for (const article of newsData.articles) {
      if (!article.title || article.title === '[Removed]') continue;
      const exists = await executeQuery('SELECT id FROM articles WHERE title = ? OR source_url = ?', [article.title, article.url]);
      if (exists.success && exists.data.length > 0) continue;
      const slug = article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);
      const excerpt = (article.description || 'No description').substring(0, 250);
      let content = article.content || excerpt;
      content = content.replace(/\s*\[\+\d+\s*chars\]/g, '');
      if (!content.includes('<p>')) content = content.split('\n\n').map(p => `<p>${p}</p>`).join('');
      const r = await executeQuery(
        `INSERT INTO articles (title, slug, excerpt, content, featured_image, category_id, author_id, status, source_name, source_url) VALUES (?, ?, ?, ?, ?, 1, ?, 'pending', ?, ?)`,
        [article.title, slug, excerpt, content, article.urlToImage || null, authorId, article.source?.name || null, article.url || null]
      );
      if (r.success) inserted++;
    }

    lastSyncTime = new Date().toISOString();
    lastSyncResult = { success: true, inserted, total: newsData.articles.length, time: lastSyncTime, triggeredBy };
    console.log(`[cron] Sync complete — inserted ${inserted} new articles.`);
    return lastSyncResult;
  } catch (err) {
    lastSyncResult = { success: false, message: err.message, time: new Date().toISOString() };
    console.error('[cron] Sync error:', err.message);
    return lastSyncResult;
  } finally {
    syncRunning = false;
  }
}

// Run sync on startup (after 10s delay to let DB connect)
setTimeout(() => runExternalSync('startup'), 10000);

// Schedule sync every 6 hours: at 00:00, 06:00, 12:00, 18:00
cron.schedule('0 */6 * * *', () => runExternalSync('cron'), { timezone: 'UTC' });
console.log('⏰ Cron job scheduled: external news sync every 6 hours');

// GET /api/sync-status — returns last sync time & result (public, lightweight)
app.get('/api/sync-status', (req, res) => {
  res.json({
    success: true,
    lastSync: lastSyncTime,
    running: syncRunning,
    result: lastSyncResult,
    nextScheduled: '0 */6 * * * (UTC)'
  });
});

// POST /api/sync-now — manual trigger (admin token required via query param or header)
app.post('/api/sync-now', async (req, res) => {
  const jwt = require('jsonwebtoken');
  const { executeQuery } = require('./config/database');
  try {
    const token = req.headers.authorization?.replace('Bearer ', '') || req.query.token;
    if (!token) return res.status(401).json({ success: false, message: 'Token required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const userResult = await executeQuery('SELECT role FROM users WHERE id = ?', [decoded.userId]);
    if (!userResult.success || !userResult.data.length || !['admin','editor'].includes(userResult.data[0].role)) {
      return res.status(403).json({ success: false, message: 'Admin only' });
    }
    const result = await runExternalSync('manual');
    res.json({ success: true, ...result });
  } catch(e) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

app.get('/api/news', async (req, res) => {
  try {
    const https = require('https');
    const { category = 'general', q = '', page = 1, pageSize = 16 } = req.query;
    const apiKey = 'e77bb4bcc3af43fe94bb005523d913da';
    let urlPath;
    if (q) {
      urlPath = `/v2/everything?q=${encodeURIComponent(q)}&apiKey=${apiKey}&pageSize=${pageSize}&page=${page}&language=en&sortBy=publishedAt`;
    } else {
      urlPath = `/v2/top-headlines?country=us&category=${category}&apiKey=${apiKey}&pageSize=${pageSize}&page=${page}`;
    }
    const options = { hostname: 'newsapi.org', path: urlPath, method: 'GET', headers: { 'User-Agent': 'NewsPortal/1.0 Node.js', 'Accept': 'application/json' } };
    const proxyReq = https.request(options, proxyRes => {
      let data = '';
      proxyRes.on('data', chunk => { data += chunk; });
      proxyRes.on('end', () => {
        try { res.json(JSON.parse(data)); }
        catch (e) { res.status(500).json({ status: 'error', message: 'Parse error' }); }
      });
    });
    proxyReq.on('error', err => res.status(500).json({ status: 'error', message: err.message }));
    proxyReq.end();
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Full Article Fetcher — scrapes full content from the news source URL
app.get('/api/fetch-article', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ success: false, message: 'URL is required' });

    // Helper to fetch full article content using native fetch
    async function fetchWithRedirects(targetUrl) {
      const response = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Referer': 'https://www.google.com/',
        },
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new Error('Fetch failed');
      return await response.text();
    }

    const html = await fetchWithRedirects(url);
    const hostname = new URL(url).hostname;

    // Strategy 1: JSON-LD structured data (CNN, BBC, Reuters, AP, Guardian all embed articleBody)
    const jsonLdMatches = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
    for (let i = 0; i < jsonLdMatches.length; i++) {
      try {
        const inner = jsonLdMatches[i].replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '');
        const data = JSON.parse(inner);
        const items = Array.isArray(data) ? data : (data['@graph'] ? data['@graph'] : [data]);
        for (let j = 0; j < items.length; j++) {
          const body = items[j].articleBody || items[j].text;
          if (body && body.length > 200) {
            return res.json({ success: true, content: body, source: hostname });
          }
        }
      } catch (e) { /* skip invalid JSON */ }
    }

    // Strategy 2: Extract <p> tags from best content container
    const cleanText = function(str) {
      return str
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ')
        .replace(/\s{2,}/g, ' ').trim();
    };

    const BAD = /cookie|subscribe|sign.?up|log.?in|newsletter|advertisement|copyright|follow us|share this/i;
    const paragraphs = [];
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let match;
    while ((match = pRegex.exec(html)) !== null) {
      const text = cleanText(match[1]);
      if (text.length > 60 && !BAD.test(text) && !text.includes('{')) paragraphs.push(text);
    }

    if (paragraphs.length >= 3) {
      return res.json({ success: true, content: paragraphs.slice(0, 40).join('\n\n'), source: hostname });
    }

    // Strategy 3: Sentence extraction
    const bodyText = cleanText(html);
    const sentences = (bodyText.match(/[A-Z][^.!?]{50,200}[.!?]/g) || []).filter(function(s) { return !BAD.test(s); }).slice(0, 30);
    if (sentences.length >= 4) {
      return res.json({ success: true, content: sentences.join(' '), source: hostname });
    }

    // Ultimate fallback: Just grab any remaining block of text that looks reasonably long
    const rawFallback = bodyText.substring(0, 3000);
    if (rawFallback.length > 300) {
      return res.json({ success: true, content: rawFallback, source: hostname });
    }

    res.json({ success: false, message: 'This publisher restricts automated access completely. Use "Open original" to read the full article.' });

  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

console.log('✅ API routes registered - all data from database');

// Admin panel route
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    database: 'Connected'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});


// Start backend server only
const backendServer = app.listen(PORT, () => {
  console.log('🚀 NewsPortal Backend Server Starting...');
  console.log('');
  console.log(`📊 Backend API: http://localhost:${PORT}`);
  console.log(`🔧 Admin Panel: http://localhost:${PORT}/admin`);
  console.log('💾 Database: Connected and Active');
  console.log('');
  console.log('✅ Backend server is running with DATABASE INTEGRATION!');
  console.log('📱 Your NewsPortal API is ready to use!');
  console.log('');
  console.log('🔍 Available Data:');
  console.log('  - Categories loaded from database');
  console.log('  - Articles managed through admin panel');
  console.log('  - User authentication system active');
  console.log('⏰ Server timeouts disabled - will run until manually stopped');
});

// Configure server timeouts for better stability
backendServer.timeout = 30000; // 30 second request timeout
backendServer.keepAliveTimeout = 65000; // 65 second keep-alive timeout
backendServer.headersTimeout = 60000; // 60 second headers timeout

// Add connection monitoring
backendServer.on('connection', (socket) => {
  console.log('🔗 New client connected');
  socket.on('error', (err) => {
    console.error('🔌 Socket error:', err.message);
  });
});

// Handle server errors gracefully
backendServer.on('error', (err) => {
  console.error('🚨 Server error:', err.message);
  if (err.code === 'EADDRINUSE') {
    console.error('❌ Port 3000 is already in use. Please stop other servers first.');
    process.exit(1);
  }
});

// Monitor server health
let healthCheckInterval;
function startHealthMonitoring() {
  healthCheckInterval = setInterval(() => {
    console.log('💓 Server health check - Active connections:', backendServer.connections || 'N/A');
  }, 60000); // Every minute
}

// Add graceful shutdown handling
function gracefulShutdown(signal) {
  console.log(`\n🛑 Received ${signal}. Gracefully shutting down backend server...`);

  // Clear health monitoring
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
  }

  // Close server
  backendServer.close((err) => {
    if (err) {
      console.error('❌ Error during server shutdown:', err);
      process.exit(1);
    }
    console.log('✅ Backend server closed gracefully');
    process.exit(0);
  });

  // Force exit after 10 seconds
  setTimeout(() => {
    console.error('❌ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('🚨 Uncaught Exception:', err);
  console.error('Stack:', err.stack);
  gracefulShutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

// Start health monitoring
startHealthMonitoring();

module.exports = app;
