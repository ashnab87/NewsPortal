const url = 'https://9to5mac.com/2026/04/22/whatsapp-plus-subscription-launching-soon-with-new-features/';
async function scrapeArticle(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } });
  const html = await response.text();
  const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const rawContent = (articleMatch && articleMatch[1]) || (mainMatch && mainMatch[1]) || html;
  
  const paragraphs = [];
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = pRegex.exec(rawContent)) !== null) {
    paragraphs.push(m[1].length);
  }
  console.log('Paragraph lengths:', paragraphs);
}
scrapeArticle(url);
