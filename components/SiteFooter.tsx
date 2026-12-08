import Link from 'next/link';
import { ResilientImage } from '@/components/ResilientImage';
import { STITCH_ASSETS } from '@/lib/zenlabs-data';

export function SiteFooter() {
  return (
    <footer className="bg-surface border-t border-border">
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-3">
            <ResilientImage
              src={STITCH_ASSETS.corporateLogo}
              alt="ZENLABS by Zeno"
              width={140}
              height={32}
              fallbackIcon="logo"
              fallbackLabel="ZENLABS"
              className="h-8 w-auto object-contain self-start"
            />
            <p className="font-body text-sm text-on-surface-variant max-w-sm">
              Building Technology. Enabling Business. Creating Impact.
            </p>
            <div className="flex flex-col gap-0.5 text-sm text-on-surface-variant pt-1">
              <span className="font-semibold text-primary">
                ZenLabs Venture Management, Inc.
              </span>
              <span>Iloilo City, Western Visayas, Philippines</span>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-primary mb-3">Solutions</h3>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <Link href="/platform#bulig-flagship" className="hover:text-secondary transition-colors">
                  Bulig.ai ERP
                </Link>
              </li>
              <li>
                <Link href="/#what-we-do" className="hover:text-secondary transition-colors">
                  Business Automation
                </Link>
              </li>
              <li>
                <Link href="/platform#practical-ai" className="hover:text-secondary transition-colors">
                  Enterprise AI Systems
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-primary mb-3">Venture Studio</h3>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <Link href="/#ventures" className="hover:text-secondary transition-colors">
                  Zenterra
                </Link>
              </li>
              <li>
                <Link href="/#ventures" className="hover:text-secondary transition-colors">
                  Buildwise AI
                </Link>
              </li>
              <li>
                <Link href="/#ventures" className="hover:text-secondary transition-colors">
                  ZenCare
                </Link>
              </li>
              <li>
                <Link href="/platform#platform-ventures" className="hover:text-secondary transition-colors">
                  MadBox
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-primary mb-3">Capability</h3>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <Link href="/platform#academy" className="hover:text-secondary transition-colors">
                  ZenLabs Academy
                </Link>
              </li>
              <li>
                <Link href="/#framework" className="hover:text-secondary transition-colors">
                  Transformation Framework
                </Link>
              </li>
              <li>
                <Link href="/#ventures" className="hover:text-secondary transition-colors">
                  EdTech Partners
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-primary mb-3">Studio</h3>
            <ul className="flex flex-col gap-2 text-sm text-on-surface-variant">
              <li>
                <Link href="/#about" className="hover:text-secondary transition-colors">
                  About ZenLabs
                </Link>
              </li>
              <li>
                <Link href="/platform#impact-metrics" className="hover:text-secondary transition-colors">
                  Impact &amp; Case Studies
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="hover:text-secondary transition-colors">
                  Contact Studio
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-text-muted">
          <span>© 2026 ZenLabs Venture Management, Inc. All rights reserved.</span>
          <span>Engineered &amp; built in Iloilo City, Philippines · zeno@zenlabs.me</span>
        </div>
      </div>
    </footer>
  );
}
