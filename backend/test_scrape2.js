const url = 'https://9to5mac.com/2026/04/22/whatsapp-plus-subscription-launching-soon-with-new-features/';
async function scrapeArticle(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } });
  const html = await response.text();
  console.log('HTML Length:', html.length);
  
  const cleanText = str => str.replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s{2,}/g, ' ').trim();

  const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const rawContent = (articleMatch && articleMatch[1]) || (mainMatch && mainMatch[1]) || html;
  
  const BAD = /cookie|subscribe|sign.?up|log.?in|newsletter|advertisement|copyright|follow us/i;
  const paragraphs = [];
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = pRegex.exec(rawContent)) !== null) {
    const text = cleanText(m[1]);
    if (text.length > 60 && !BAD.test(text) && !text.includes('{')) paragraphs.push(text);
  }
  
  console.log('Found paragraphs:', paragraphs.length);
  if (paragraphs.length >= 3) return paragraphs.slice(0, 40).join('\n\n');
  return null;
}
scrapeArticle(url).then(c => console.log('Scraped length:', c ? c.length : 0)).catch(console.error);
