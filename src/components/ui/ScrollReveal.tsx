import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';

type RevealVariant = 'fade-up' | 'soft-scale';

export function getStaggerDelay(index: number): number {
  return (index % 3) * 85;
}

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
}

export function ScrollReveal({
  children,
  className = '',
  variant = 'fade-up',
  delay = 0,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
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

    if (rect.top <= viewportHeight + 120) {
      setIsVisible(true);

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 120) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '120px 0px 120px 0px',
      },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  const baseClass =
    variant === 'soft-scale' ? 'meraki-scroll-reveal-soft' : 'meraki-scroll-reveal';

  const revealedClass = isVisible ? 'is-revealed' : '';

  const transitionStyle: CSSProperties | undefined =
    delay > 0 ? { transitionDelay: `${Math.min(delay, 600)}ms` } : undefined;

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
