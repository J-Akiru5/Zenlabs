'use client';

import { type RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/components/anim/gsap';

export const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const REVEAL_START = 'top 80%';
const REVEAL_DISTANCE = 18;

function queryAll<T extends Element>(root: Element, selector: string) {
  return Array.from(root.querySelectorAll<T>(selector));
}

function readStagger(group: HTMLElement, fallback = 0.08) {
  const value = Number(group.dataset.revealStagger);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function revealOnScroll(trigger: HTMLElement, targets: HTMLElement[], stagger: number) {
  if (!targets.length) return;

  gsap.fromTo(
    targets,
    { opacity: 0, y: REVEAL_DISTANCE },
    {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: 'power2.out',
      stagger,
      scrollTrigger: {
        trigger,
        start: REVEAL_START,
        once: true,
        // A deep link or a restored scroll position can put a trigger above
        // the viewport before ScrollTrigger initialises. Reveal anything that
        // the scroll position has already passed instead of leaving it hidden.
        onRefresh: (self) => {
          if (self.progress > 0) self.animation?.play();
        },
      },
    }
  );
}

/**
 * Drives the shared reveal vocabulary used by the marketing pages:
 * - data-hero-item: staggered on-load entrance
 * - data-reveal-group + direct-child data-reveal-item: staggered scroll reveal
 * - data-reveal: single scroll reveal
 * - data-float: slow ambient drift (transform only)
 *
 * Reduced motion is handled with gsap.matchMedia(). The reduce branch sets the
 * final state and creates no ScrollTriggers.
 */
export function useSectionReveals(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERY, () => {
        const heroItems = queryAll<HTMLElement>(root, '[data-hero-item]');
        if (heroItems.length) {
          gsap.fromTo(
            heroItems,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              stagger: 0.08,
              delay: 0.06,
            }
          );
        }

        queryAll<HTMLElement>(root, '[data-reveal-group]').forEach((group) => {
          const items = Array.from(
            group.querySelectorAll<HTMLElement>(':scope > [data-reveal-item]')
          );
          revealOnScroll(group, items, readStagger(group));
        });

        queryAll<HTMLElement>(root, '[data-reveal]').forEach((element) => {
          revealOnScroll(element, [element], 0);
        });

        queryAll<HTMLElement>(root, '[data-float]').forEach((element, index) => {
          gsap.to(element, {
            y: -8,
            duration: 6.5 + index * 0.5,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          });
        });
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        const finalTargets = queryAll<HTMLElement>(
          root,
          '[data-hero-item], [data-reveal], [data-reveal-item]'
        );
        if (finalTargets.length) {
          gsap.set(finalTargets, {
            opacity: 1,
            y: 0,
            clearProps: 'transform',
          });
        }
      });

      let active = true;
      document.fonts?.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });

      return () => {
        active = false;
        mm.revert();
      };
    },
    { scope }
  );
}
