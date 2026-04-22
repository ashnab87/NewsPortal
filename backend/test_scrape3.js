const url = 'https://9to5mac.com/2026/04/22/whatsapp-plus-subscription-launching-soon-with-new-features/';
async function scrapeArticle(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } });
  const html = await response.text();
  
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
  return null;
}
scrapeArticle(url).then(c => console.log('JSON LD length:', c ? c.length : 0)).catch(console.error);
