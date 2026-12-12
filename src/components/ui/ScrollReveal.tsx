import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

type RevealVariant = 'fade-up' | 'soft-scale';

export function getStaggerDelay(index: number): number {
  return (index % 3) * 65;
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  immediate?: boolean;
}

export function ScrollReveal({
  children,
  className = '',
  variant = 'fade-up',
  delay = 0,
  immediate = false,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(immediate);

  useEffect(() => {
    if (immediate) {
      setIsVisible(true);

      return;
    }

    const el = containerRef.current;

    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);

      return;
    }

    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 800;
    const rect = el.getBoundingClientRect();

    if (rect.top <= viewportHeight + 260) {
      setIsVisible(true);

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 260) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '260px 0px 260px 0px',
      },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [immediate]);

  const baseClass =
    variant === 'soft-scale' ? 'meraki-scroll-reveal-soft' : 'meraki-scroll-reveal';

  const revealedClass = isVisible ? 'is-revealed' : '';

  const transitionStyle: CSSProperties | undefined =
    delay > 0 && !immediate ? { transitionDelay: `${Math.min(delay, 320)}ms` } : undefined;

  return (
    <div
      ref={containerRef}
      style={transitionStyle}
      className={`${baseClass} ${revealedClass} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
