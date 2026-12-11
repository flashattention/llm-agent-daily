// GET /api/preview?url=<card url>
// Finds the page's og:image (or twitter:image) and redirects to it.
// Only URLs listed in news.json are accepted, so this can't be used as an open proxy.
const fs = require('fs');
const path = require('path');

function allowedUrls() {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'news.json'), 'utf8'));
    return new Set((d.items || []).map((x) => x.url));
  } catch {
    return new Set();
  }
}

function pickImage(html, base) {
  const head = html.slice(0, 300000);
  const metas = head.match(/<meta\b[^>]*>/gi) || [];
  const want = ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src'];
  const found = {};
  for (const m of metas) {
    const key = (m.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i) || [])[1];
    const val = (m.match(/\bcontent\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (key && val && !found[key.toLowerCase()]) found[key.toLowerCase()] = val;
  }
  for (const k of want) {
    if (found[k]) {
      try {
        return new URL(found[k].replace(/&amp;/g, '&'), base).href;
      } catch {}
    }
  }
  return null;
}

// Images that are the same for every page on a site (logos) make poor previews.
const GENERIC = /arxiv-logo|static\.arxiv\.org|arxiv\.org\/static|\/favicon|default[-_]?og|\/logo\.(png|svg|jpe?g)$/i;

// arXiv abstract pages only carry the arXiv logo; alphaXiv serves a per-paper image.
function sourceFor(target) {
  const m = target.match(/^https:\/\/arxiv\.org\/abs\/([\w.\/-]+?)(v\d+)?\/?$/);
  return m ? `https://www.alphaxiv.org/abs/${m[1]}` : target;
}

module.exports = async (req, res) => {
  const target = (req.query && req.query.url) || '';
  if (!target || !allowedUrls().has(target)) {
    res.status(404).end();
    return;
  }
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(sourceFor(target), {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; LLMAgentDaily/1.0; +link-preview)',
        accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(t);
    const img = r.ok ? pickImage(await r.text(), r.url || target) : null;
    if (!img || !/^https:\/\//.test(img) || GENERIC.test(img)) {
      res.setHeader('Cache-Control', 'public, s-maxage=3600');
      res.status(404).end();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    res.redirect(302, img);
  } catch {
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    res.status(404).end();
  }
};
