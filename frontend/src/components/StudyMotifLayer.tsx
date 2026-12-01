import React, { useEffect, useRef } from 'react';

const StudyMotifLayer: React.FC = () => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smallOrCoarse = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    if (!layer || reduceMotion || smallOrCoarse) return;

    const motifs = Array.from(layer.querySelectorAll<HTMLElement>('[data-study-motif]'));
    const visible = new Set<HTMLElement>();
    const basePositions = new Map<HTMLElement, number>();
    let frame = 0;

    const measure = () => {
      motifs.forEach((motif) => {
        basePositions.set(motif, motif.getBoundingClientRect().top + window.scrollY);
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const motif = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          visible.add(motif);
          motif.dataset.visible = 'true';
        } else {
          visible.delete(motif);
          delete motif.dataset.visible;
        }
      });
      if (visible.size && document.visibilityState === 'visible') requestFrame();
    }, { rootMargin: '80px 0px' });

    const requestFrame = () => {
      if (!frame) frame = window.requestAnimationFrame(updateParallax);
    };

    const updateParallax = () => {
      frame = 0;
      if (document.visibilityState !== 'visible') return;
      const viewportCenter = window.innerHeight * 0.5;
      visible.forEach((motif) => {
        const baseTop = basePositions.get(motif) ?? motif.offsetTop;
        const depth = Number(motif.dataset.depth || 0.012);
        const offset = Math.max(-18, Math.min(18, (window.scrollY + viewportCenter - baseTop) * depth));
        motif.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    };

    const onScroll = () => requestFrame();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        layer.dataset.paused = 'true';
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
      } else {
        delete layer.dataset.paused;
        requestFrame();
      }
    };

    if (document.visibilityState === 'hidden') layer.dataset.paused = 'true';
    measure();
    motifs.forEach((motif) => observer.observe(motif));
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="study-motif-layer" ref={layerRef} aria-hidden="true">
      <svg className="study-motif study-motif-book" data-study-motif data-depth="0.012" viewBox="0 0 180 130" fill="none">
        <g className="study-motif-float">
        <g className="study-ink" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 30c23-6 46-2 72 13v68c-24-13-48-17-72-11V30Z" />
          <path d="M162 30c-23-6-46-2-72 13v68c24-13 48-17 72-11V30Z" />
          <path d="M29 46c15-3 29 0 43 7M29 58c15-3 29 0 43 7M29 70c12-2 23 0 34 4M151 46c-15-3-29 0-43 7m43 5c-15-3-29 0-43 7m43 5c-12-2-23 0-34 4" />
          <path className="study-red" d="M90 43v68" />
        </g>
        </g>
      </svg>

      <svg className="study-motif study-motif-idea" data-study-motif data-depth="0.018" viewBox="0 0 120 140" fill="none">
        <g className="study-motif-float">
        <g className="study-red" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 20a31 31 0 0 0-19 55c5 4 8 10 8 16h22c0-6 3-12 8-16a31 31 0 0 0-19-55Z" />
          <path d="M49 99h22m-20 9h18m-14 9h10M60 7v6M18 39l8 4m68-4-8 4M26 73l-8 4m84-4-8-4" />
        </g>
        <path className="study-blue" d="M60 38v20m-10-10h20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </svg>

      <svg className="study-motif study-motif-orbit" data-study-motif data-depth="0.01" viewBox="0 0 150 120" fill="none">
        <g className="study-motif-float">
        <g className="study-blue" stroke="currentColor" strokeWidth="1.5">
          <ellipse cx="75" cy="60" rx="57" ry="25" transform="rotate(-24 75 60)" />
          <ellipse cx="75" cy="60" rx="57" ry="25" transform="rotate(31 75 60)" />
          <circle cx="75" cy="60" r="7" fill="currentColor" stroke="none" />
          <circle cx="117" cy="38" r="4" fill="#F3F2EE" />
        </g>
        </g>
      </svg>

      <svg className="study-motif study-motif-notes" data-study-motif data-depth="0.016" viewBox="0 0 140 160" fill="none">
        <g className="study-motif-float">
        <g className="study-ink" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M30 17h62l19 19v106H30V17Z" />
          <path d="M92 17v20h19M45 58h51M45 73h51M45 88h39M45 103h48" />
          <path className="study-red" d="M45 119h26" />
        </g>
        <path className="study-blue" d="m96 111 21-21 8 8-21 21-10 2 2-10Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
};

export default StudyMotifLayer;
