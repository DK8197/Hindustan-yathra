'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface TourSectionNavItem {
  id: string;
  label: string;
}

export function TourSectionNav({
  sections,
  ariaLabel,
}: {
  sections: TourSectionNavItem[];
  ariaLabel: string;
}) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (sections.length === 0) return;

    const observedElements = sections
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (observedElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top)
          );

        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-145px 0px -58% 0px',
        threshold: [0.05, 0.25],
      }
    );

    observedElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    const container = containerRef.current;
    const pill = pillRefs.current[activeId];
    if (!container || !pill) return;

    const containerRect = container.getBoundingClientRect();
    const pillRect = pill.getBoundingClientRect();

    const offsetLeft =
      pillRect.left -
      containerRect.left +
      container.scrollLeft -
      (containerRect.width - pillRect.width) / 2;

    container.scrollTo({
      left: Math.max(0, offsetLeft),
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  }, [activeId, shouldReduceMotion]);

  if (sections.length === 0) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className="sticky top-16 z-30 border-b border-black/10 bg-white/85 backdrop-blur-md sm:top-[72px] md:top-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-12">
        <div
          ref={containerRef}
          className="flex items-center gap-1.5 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {sections.map((section) => {
            const isActive = activeId === section.id;

            return (
              <a
                key={section.id}
                ref={(el) => {
                  pillRefs.current[section.id] = el;
                }}
                href={`#${section.id}`}
                onClick={() => setActiveId(section.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`relative flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B] focus-visible:ring-offset-1 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-700 hover:bg-[#EEF3F7] hover:text-himalaya-900'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="tour-section-active-pill"
                    aria-hidden="true"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', duration: 0.35, bounce: 0.1 }
                    }
                    className="absolute inset-0 rounded-full bg-[#8C3B2B] shadow-sm"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  {section.label}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
