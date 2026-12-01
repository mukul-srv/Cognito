import React, { useEffect, useRef } from 'react';

/** Reveal once as a section enters view; content stays visible without JS or reduced motion. */
const ScrollReveal: React.FC<React.PropsWithChildren<{ className?: string; delay?: number }>> = ({ children, className = '', delay = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    const revealNode = node?.firstElementChild as HTMLDivElement | null;
    if (!node || !revealNode || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    revealNode.dataset.reveal = 'pending';
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        revealNode.dataset.reveal = 'visible';
        observer.disconnect();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}>
      <div data-reveal-content>{children}</div>
    </div>
  );
};

export default ScrollReveal;
