const BASE = 'https://www.zenlabs.me';

const get = async (path) => {
  const res = await fetch(BASE + path, { redirect: 'follow' });
  const text = await res.text();
  return { res, text };
};

const pick = (html, re) => {
  const m = html.match(re);
  return m ? m[1] : null;
};

const out = {};

// robots.txt
{
  const { res, text } = await get('/robots.txt');
  out.robots = {
    status: res.status,
    hasSitemap: /Sitemap:\s*https:\/\/www\.zenlabs\.me\/sitemap\.xml/i.test(text),
    disallowsAdmin: /Disallow:\s*\/admin/i.test(text),
    disallowsApi: /Disallow:\s*\/api\//i.test(text),
  };
  out.robotsRaw = text.trim().split('\n').slice(0, 8);
}

// sitemap.xml
{
  const { res, text } = await get('/sitemap.xml');
  const locs = [...text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const lastmods = [...text.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]);
  out.sitemap = { status: res.status, locs, lastmods };
}

// pages
for (const path of ['/', '/platform']) {
  const { res, text } = await get(path);
  const jsonld = [...text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(
    (m) => m[1]
  );
  const types = [];
  for (const raw of jsonld) {
    try {
      const parsed = JSON.parse(raw);
      const nodes = Array.isArray(parsed) ? parsed : [parsed];
      for (const node of nodes) types.push(node['@type']);
    } catch {
      types.push('INVALID_JSON');
    }
  }

  out[path] = {
    status: res.status,
    title: pick(text, /<title>(.*?)<\/title>/s),
    titleLength: (pick(text, /<title>(.*?)<\/title>/s) || '').length,
    description: pick(text, /name="description" content="([^"]*)"/),
    canonical: pick(text, /rel="canonical" href="([^"]*)"/),
    ogUrl: pick(text, /property="og:url" content="([^"]*)"/),
    ogImage: pick(text, /property="og:image" content="([^"]*)"/),
    twitterImage: pick(text, /name="twitter:image" content="([^"]*)"/),
    robots: pick(text, /name="robots" content="([^"]*)"/),
    jsonldTypes: types,
  };
}

// assets
for (const asset of ['/og.png', '/apple-icon.png', '/icon.png', '/manifest.webmanifest']) {
  const res = await fetch(BASE + asset, { redirect: 'follow' });
  out[asset] = { status: res.status, type: res.headers.get('content-type') };
}

// admin must not be indexable
{
  const res = await fetch(BASE + '/admin', { redirect: 'manual' });
  const location = res.headers.get('location');
  out['/admin'] = { status: res.status, location };
}

console.log(JSON.stringify(out, null, 2));
