'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Cpu, Layers, Sprout, Stethoscope, HardHat } from 'lucide-react';

type FallbackIcon = 'ecosystem' | 'logo' | 'zenterra' | 'buildwise' | 'zencare' | 'edtech';

interface ResilientImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  className?: string;
  containerClassName?: string;
  fallbackIcon?: FallbackIcon;
  fallbackLabel?: string;
  priority?: boolean;
  sizes?: string;
}

function getFallbackIcon(type: FallbackIcon = 'ecosystem') {
  switch (type) {
    case 'zenterra':
      return <Sprout className="w-7 h-7 text-secondary" aria-hidden="true" />;
    case 'buildwise':
      return <HardHat className="w-7 h-7 text-secondary" aria-hidden="true" />;
    case 'zencare':
      return <Stethoscope className="w-7 h-7 text-secondary" aria-hidden="true" />;
    case 'edtech':
      return <Layers className="w-7 h-7 text-secondary" aria-hidden="true" />;
    default:
      return <Cpu className="w-8 h-8 text-secondary" aria-hidden="true" />;
  }
}

function ZenLabsWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-2 select-none whitespace-nowrap"
      aria-label="ZENLABS by Zeno"
    >
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="4" fill="#0a1128" />
        <path
          d="M8 10.5H24L11.5 21.5H24"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 16H25"
          stroke="#0ea5e9"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-[0.14em] text-primary ${
            compact ? 'text-base' : 'text-lg'
          }`}
        >
          ZENLABS
        </span>
        <span className="font-body text-[10px] font-semibold tracking-[0.18em] text-secondary uppercase mt-0.5">
          by Zeno
        </span>
      </span>
    </span>
  );
}

export function ResilientImage({
  src,
  fallbackSrc,
  alt,
  width,
  height,
  fill = false,
  className = '',
  containerClassName = '',
  fallbackIcon = 'ecosystem',
  fallbackLabel,
  priority = false,
  sizes,
}: ResilientImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'empty'>('primary');

  const activeSrc = stage === 'primary' ? src : stage === 'fallback' ? fallbackSrc : undefined;

  const handleError = () => {
    if (stage === 'primary' && fallbackSrc) {
      setStage('fallback');
    } else {
      setStage('empty');
    }
  };

  if (stage === 'empty' || !activeSrc) {
    if (fallbackIcon === 'logo') {
      return <ZenLabsWordmark compact={height !== undefined && height <= 32} />;
    }

    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container via-surface-dim to-sky-light/40 border border-border rounded text-center p-4 ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        {getFallbackIcon(fallbackIcon)}
        <span className="font-display font-semibold text-sm text-primary">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={activeSrc}
        alt={alt}
        fill
        unoptimized
        sizes={sizes || '(max-width: 768px) 100vw, 50vw'}
        priority={priority}
        referrerPolicy="no-referrer"
        className={className}
        onError={handleError}
      />
    );
  }

  return (
    <Image
      src={activeSrc}
      alt={alt}
      width={width || 800}
      height={height || 500}
      unoptimized
      priority={priority}
      referrerPolicy="no-referrer"
      className={className}
      onError={handleError}
    />
  );
}
