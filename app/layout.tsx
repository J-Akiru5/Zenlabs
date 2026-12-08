import type { Metadata } from 'next';
import { League_Spartan, Open_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { MotionProvider } from '@/components/MotionProvider';

const leagueSpartan = League_Spartan({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-league-spartan',
  display: 'swap',
});

const openSans = Open_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-open-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ZenLabs Venture Management, Inc. | Business First. Technology Made Simple.',
  description:
    'Technology and digital transformation venture studio in Iloilo City, Philippines. Business first, technology made simple.',
  openGraph: {
    title: 'ZenLabs Venture Management, Inc. | Business First. Technology Made Simple.',
    description:
      'Technology and digital transformation venture studio in Iloilo City, Philippines. Business first, technology made simple.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZenLabs Venture Management, Inc. | Business First. Technology Made Simple.',
    description:
      'Technology and digital transformation venture studio in Iloilo City, Philippines. Business first, technology made simple.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
