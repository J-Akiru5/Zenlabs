import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { MotionProvider } from '@/components/MotionProvider';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  SITE_TAGLINE,
  organizationJsonLd,
  websiteJsonLd,
} from '@/lib/seo';

const leagueSpartan = localFont({
  src: './fonts/league-spartan.woff2',
  weight: '100 900',
  variable: '--font-league-spartan',
  display: 'swap',
});

const openSans = localFont({
  src: './fonts/open-sans.woff2',
  weight: '300 800',
  variable: '--font-open-sans',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono.woff2',
  weight: '100 800',
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_TAGLINE} | ZenLabs`,
    template: '%s | ZenLabs',
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: 'ZenLabs',
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE_NAME,
    locale: 'en_PH',
    title: `${SITE_TAGLINE} | ZenLabs`,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'ZenLabs — Business First. Technology Made Simple.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_TAGLINE} | ZenLabs`,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  category: 'technology',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a1128',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const structuredData = [organizationJsonLd(), websiteJsonLd()];

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${leagueSpartan.variable} ${openSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-surface text-on-surface font-body antialiased selection:bg-sky-light selection:text-primary"
      >
        {/* Marks the document as JS-capable before paint so the animation
            initial states never hide content when JavaScript is unavailable. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.setAttribute('data-js', 'true');",
          }}
        />
        <script
          type="application/ld+json"
          // Organization + WebSite, emitted once for every route.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
