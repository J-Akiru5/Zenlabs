# SEO

## Canonical host

Production is **https://www.zenlabs.me**. The apex `zenlabs.me` issues a 308 to the
`www` host, and Vercel redirects `*.vercel.app` URLs there too. Every absolute URL
in metadata and structured data must therefore use the `www` host, or canonicals
would point at a redirect.

`SITE_URL` in `lib/seo.ts` holds this. Override with `NEXT_PUBLIC_SITE_URL` when
running on a preview domain.

## Where things live

| Concern | File |
| --- | --- |
| Site constants, absolute URL helper, JSON-LD builders | `lib/seo.ts` |
| Global metadata (metadataBase, template, OG/Twitter, robots) | `app/layout.tsx` |
| Per-page title, description, canonical, OG | `app/page.tsx`, `app/platform/page.tsx` |
| robots.txt | `app/robots.ts` |
| sitemap.xml | `app/sitemap.ts` |
| Web manifest | `app/manifest.ts` |
| Social card (1200×630) | `public/og.png` (static asset) |
| Favicon / Apple icon | `app/icon.png`, `app/apple-icon.png` |

## Rules

1. **Every public page needs a self-referencing canonical.** Add
   `alternates: { canonical: '/your-path' }` in that page's metadata.
2. **Add the page to `app/sitemap.ts`.** It is a hand-maintained list, not a crawl.
   Its `lastmod` reads the newest `updated_at` across `venture`, `insight`, and
   `case_study`, falling back to build time if the database is unreachable.
3. **Do not index the admin.** `app/robots.ts` disallows `/admin` and `/api/`, and
   the admin layout sets `robots: { index: false, follow: false }`. Keep both.
4. **Structured data must describe visible content.** Organization, WebSite, and
   BreadcrumbList are emitted today. Do not add a schema type for a page that does
   not show that content.
5. **Titles go through the template** `%s | ZenLabs` in the root layout. The home
   page overrides it with a full `absolute` title.

## Verify

```bash
node scripts/verify-seo.mjs
```

Checks robots.txt, the sitemap, canonicals, OG tags, JSON-LD types, and asset
status codes against the live domain. A Lighthouse SEO run should stay at 100;
it is a technical baseline, not a ranking prediction.

## Not covered here

- **Google Search Console**: submit `https://www.zenlabs.me/sitemap.xml` and
  monitor coverage. Requires owner access.
- **Content depth**: insights and case studies currently render as cards without
  their own URLs. Dedicated pages (`/insights/[slug]`) are the largest remaining
  organic-search opportunity.
- **Core Web Vitals**: tracked separately; see the performance work.
