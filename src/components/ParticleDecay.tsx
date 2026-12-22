import React, { useEffect, useState } from 'react';

export interface BurstSpec {
  id: number;
  x: number;
  y: number;
}

const P_COLORS = ['#8B5CF6', '#A78BFA', '#10B981', '#4F8EF7', '#6EE7B7', '#C4B5FD'];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

interface Particle {
  id: number;
  px: string;
  py: string;
  color: string;
  size: number;
  dur: string;
  delay: string;
}

const ParticleShower: React.FC<{ spec: BurstSpec }> = ({ spec }) => {
  const particles: Particle[] = React.useMemo(() => {
    const out: Particle[] = [];
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2 + rnd(i) * 0.6;
      const dist = 30 + rnd(i + 31) * 74;
      out.push({
        id: i,
        px: `${Math.cos(angle) * dist}px`,
        py: `${Math.sin(angle) * dist - 26}px`,
        color: P_COLORS[i % P_COLORS.length],
        size: 3 + rnd(i + 77) * 5,
        dur: `${0.55 + rnd(i + 101) * 0.55}s`,
        delay: `${rnd(i + 173) * 60}ms`,
      });
    }
    return out;
  }, []);

  return (
    <div className="pointer-events-none fixed z-[120]" style={{ left: spec.x, top: spec.y }}>
      {particles.map(p => (
        <span
          key={p.id}
          className="particle-dot"
          style={
            {
              width: p.size,
              height: p.size,
              background: p.color,
              boxShadow: `0 0 12px ${p.color}`,
              animationDelay: p.delay,
              '--px': p.px,
              '--py': p.py,
              '--pd': p.dur,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

export const ParticleDecayManager: React.FC = () => {
  const [bursts, setBursts] = useState<BurstSpec[]>([]);
  const idRef = React.useRef(0);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ x: number; y: number }>).detail;
      if (!detail) return;
      const id = ++idRef.current;
      setBursts(prev => [...prev, { id, x: detail.x, y: detail.y }]);
      setTimeout(() => {
        setBursts(prev => prev.filter(b => b.id !== id));
      }, 1300);
    };
    window.addEventListener('hb:magic-polish', handler as EventListener);
    return () => window.removeEventListener('hb:magic-polish', handler as EventListener);
  }, []);

  return (
    <>
      {bursts.map(b => (
        <ParticleShower key={b.id} spec={b} />
      ))}
    </>
  );
};