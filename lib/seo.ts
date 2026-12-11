/**
 * Central SEO constants and structured-data builders.
 *
 * Canonical host is www.zenlabs.me: the apex domain 308-redirects to it, so
 * every absolute URL here must use the www host or canonicals will point at a
 * redirecting URL.
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ?? 'https://www.zenlabs.me';

export const SITE_NAME = 'ZenLabs Venture Management, Inc.';

export const SITE_TAGLINE = 'Business First. Technology Made Simple.';

export const DEFAULT_DESCRIPTION =
  'Technology and digital transformation venture studio in Iloilo City, Philippines. We help organizations adopt AI, automation, and modern business systems.';

export const DEFAULT_OG_IMAGE = '/og.png';

export const CONTACT_EMAIL = 'zeno@zenlabs.me';

export function absoluteUrl(path = '/'): string {
  return new URL(path, SITE_URL).toString();
}

/** Organization schema for the company itself. */
export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absoluteUrl('/#organization'),
    name: SITE_NAME,
    alternateName: 'ZenLabs',
    url: SITE_URL,
    logo: absoluteUrl('/images/logo/zenlabs-logo.png'),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: DEFAULT_DESCRIPTION,
    email: CONTACT_EMAIL,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Iloilo City',
      addressRegion: 'Western Visayas',
      addressCountry: 'PH',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Philippines',
    },
    knowsAbout: [
      'Digital transformation',
      'Business process automation',
      'Artificial intelligence',
      'Enterprise resource planning',
      'Change management',
    ],
  };
}

/** WebSite schema, linked to the Organization. */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: 'ZenLabs',
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    publisher: { '@id': absoluteUrl('/#organization') },
    inLanguage: 'en-PH',
  };
}

/** Breadcrumbs for a nested page. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
