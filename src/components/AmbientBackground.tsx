import React, { useEffect, useMemo, useRef } from 'react';

interface Bubble {
  left: number;
  size: number;
  rise: number;
  swaySpeed: number;
  swayPhase: number;
  opacity: number;
}

const BUBBLE_COUNT = 14;

const makeBubbles = (): Bubble[] =>
  Array.from({ length: BUBBLE_COUNT }, () => ({
    left: 3 + Math.random() * 94,
    size: 12 + Math.random() * 36,
    rise: 12 + Math.random() * 12,
    swaySpeed: 0.4 + Math.random() * 0.5,
    swayPhase: Math.random() * Math.PI * 2,
    opacity: 0.16 + Math.random() * 0.04,
  }));

export const AmbientBackground: React.FC = () => {
  const bubbles = useMemo(makeBubbles, []);
  const bubbleRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const winH = useRef<number>(typeof window !== 'undefined' ? window.innerHeight : 900);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      bubbleRefs.current.forEach((el, i) => {
        if (!el) return;
        const b = bubbles[i];
        el.style.transform = `translate3d(${Math.sin(b.swayPhase) * 15}px, ${-winH.current * 0.18 - i * 26}px, 0)`;
      });
      return;
    }

    let raf = 0;
    let t0 = performance.now();
    let running = true;

    const resize = () => {
      winH.current = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const frame = (now: number) => {
      if (!running) return;
      const t = now / 1000;
      const span = winH.current + 120;
      bubbleRefs.current.forEach((el, i) => {
        if (!el) return;
        const b = bubbles[i];
        const progress = (t / b.rise + i / BUBBLE_COUNT) % 1;
        const y = span * (1 - progress) - b.size;
        const x = Math.sin(t * b.swaySpeed + b.swayPhase) * 15;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [bubbles]);

  return (
    <div aria-hidden className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <div className="mesh-blob mesh-indigo absolute" />
      <div className="mesh-blob mesh-violet absolute" />
      <div className="mesh-blob mesh-emerald absolute" />

      {bubbles.map((b, i) => (
        <span
          key={i}
          ref={el => {
            bubbleRefs.current[i] = el;
          }}
          className="absolute top-0 left-0 rounded-full bg-gradient-to-tl from-violet-400/15 via-purple-300/10 to-transparent backdrop-blur-sm border border-violet-300/30"
          style={{
            left: `${b.left}%`,
            width: b.size,
            height: b.size,
            opacity: b.opacity,
            boxShadow: 'inset 0 -6px 12px rgba(139,92,246,0.08), inset 3px 3px 10px rgba(255,255,255,0.15)',
          }}
        >
          <span
            className="absolute rounded-full"
            style={{
              top: '14%',
              left: '22%',
              width: '30%',
              height: '26%',
              background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.3), transparent 70%)',
            }}
          />
        </span>
      ))}
    </div>
  );
};