const express = require('express');
const https = require('https');
const { executeQuery } = require('../config/database');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Fetch articles from NewsAPI and save as pending
router.post('/fetch', verifyToken, requireAdmin, async (req, res) => {
  try {
    const apiKey = 'e77bb4bcc3af43fe94bb005523d913da';
    const pageSize = 5;
    const urlPath = `/v2/top-headlines?country=us&category=technology&apiKey=${apiKey}&pageSize=${pageSize}`;
    
    const options = {
      hostname: 'newsapi.org',
      path: urlPath,
      method: 'GET',
      headers: {
        'User-Agent': 'NewsPortal/1.0 Node.js',
        'Accept': 'application/json'
      }
    };

    const fetchNews = () => new Promise((resolve, reject) => {
      const proxyReq = https.request(options, proxyRes => {
        let data = '';
        proxyRes.on('data', chunk => { data += chunk; });
        proxyRes.on('end', () => {
          try { resolve(JSON.parse(data)); }
          catch (e) { reject(new Error('Parse error')); }
        });
      });
      proxyReq.on('error', reject);
      proxyReq.end();
    });

    const newsData = await fetchNews();

    if (newsData.status !== 'ok' || !newsData.articles) {
      return res.status(500).json({ success: false, message: 'Failed to fetch from NewsAPI' });
    }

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

    async function scrapeArticle(url) {
      try {
        const html = await fetchWithRedirects(url);
        const cleanText = str => str
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<!--[\s\S]*?-->/g, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ')
          .replace(/\s{2,}/g, ' ').trim();

        const jsonLdMatches = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
        for (const match of jsonLdMatches) {
          try {
            const inner = match.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '');
            const data = JSON.parse(inner);
            const items = Array.isArray(data) ? data : (data['@graph'] || [data]);
            for (const item of items) {
              const body = item.articleBody || item.text;
              if (body && body.length > 200) return body;
            }
          } catch (e) {}
        }

        const BAD = /cookie|subscribe|sign.?up|log.?in|newsletter|advertisement|copyright|follow us|share this/i;
        const paragraphs = [];
        const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
        let m;
        while ((m = pRegex.exec(html)) !== null) {
          const text = cleanText(m[1]);
          if (text.length > 60 && !BAD.test(text) && !text.includes('{')) paragraphs.push(text);
        }
        if (paragraphs.length >= 3) return paragraphs.slice(0, 40).join('\n\n');

        const bodyText = cleanText(html);
        const sentences = (bodyText.match(/[A-Z][^.!?]{50,200}[.!?]/g) || []).filter(s => !BAD.test(s)).slice(0, 30);
        if (sentences.length >= 4) return sentences.join(' ');
        
        const rawFallback = bodyText.substring(0, 3000);
        if (rawFallback.length > 300) return rawFallback;
        return null;
      } catch (err) { return null; }
    }

    let insertedCount = 0;

    for (const article of newsData.articles) {
      if (!article.title || article.title === '[Removed]') continue;

      // Check if article already exists (by title or source_url)
      const exists = await executeQuery('SELECT id FROM articles WHERE title = ? OR source_url = ?', [article.title, article.url]);
      if (exists.success && exists.data.length > 0) continue;

      const slug = article.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);
      const excerpt = article.description ? article.description.substring(0, 250) : 'No description available.';
      let content = article.content || excerpt;
      
      // Attempt to scrape full article text
      if (article.url) {
        const fullText = await scrapeArticle(article.url);
        if (fullText && fullText.length > 300) {
          content = fullText;
        }
      }

      // Strip NewsAPI truncation message
      content = content.replace(/\s*\[\+\d+\s+chars\]/g, '');
      content = content.replace(/\s*\[\+\d+\]/g, '');

      // Format as HTML paragraphs if it's plain text
      if (!content.includes('<p>')) {
        content = content.split('\n\n').map(p => `<p>${p}</p>`).join('');
      }

      const featuredImage = article.urlToImage || null;
      const sourceName = article.source?.name || null;
      const sourceUrl = article.url || null;

      // Insert as pending
      // category_id = 1 (we'll just use a default category or handle it gracefully)
      const r = await executeQuery(
        `INSERT INTO articles 
         (title, slug, excerpt, content, featured_image, category_id, author_id, status, source_name, source_url) 
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        [article.title, slug, excerpt, content, featuredImage, 1, req.user.id, sourceName, sourceUrl]
      );

      if (r.success) insertedCount++;
    }

    res.json({
      success: true,
      message: `Successfully fetched and queued ${insertedCount} articles for moderation.`
    });

  } catch (error) {
    console.error('External API fetch error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
