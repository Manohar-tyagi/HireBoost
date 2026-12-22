import React, { Suspense, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { animate } from 'framer-motion';
import { Bot, TrendingUp } from 'lucide-react';
import type { MouseRef } from './NeuralOrbital3D';

const OrbitalScene = React.lazy(() => import('./OrbitalScene').then(m => ({ default: m.OrbitalScene })));

const FloatingCard: React.FC<{ x: ReturnType<typeof useSpring>; y: ReturnType<typeof useSpring>; className?: string; children: React.ReactNode }> = ({ x, y, className = '', children }) => {
  const tx = useTransform(x, [-1, 1], [-14, 14]);
  const ty = useTransform(y, [-1, 1], [-10, 10]);
  const tz = useTransform(x, [-1, 1], [-22, 22]);
  const rotY = useTransform(x, [-1, 1], [6, -6]);
  const rotX = useTransform(y, [-1, 1], [-5, 5]);
  return (
    <motion.div style={{ x: tx, y: ty, z: tz, rotateX: rotX, rotateY: rotY }} className={className}>
      {children}
    </motion.div>
  );
};

const JobMatchCard: React.FC = () => {
  const RING_R = 30;
  const RING_C = 2 * Math.PI * RING_R;
  const gauge = useMotionValue(0);
  const gaugeText = useTransform(gauge, v => `${Math.round(v)}%`);
  const gaugeOffset = useTransform(gauge, v => RING_C * (1 - v / 100));

  useEffect(() => {
    const controls = animate(gauge, 94, { duration: 1.8, ease: 'easeOut', delay: 0.5 });
    return () => controls.stop();
  }, [gauge]);

  return (
    <div className="space-glass rounded-2xl p-4">
      <div className="flex items-center gap-4">
        <div className="relative w-[92px] h-[92px] flex-shrink-0">
          <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90">
            <defs>
              <linearGradient id="focalGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>
            <circle cx="44" cy="44" r={RING_R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" strokeLinecap="round" />
            <motion.circle
              cx="44"
              cy="44"
              r={RING_R}
              fill="none"
              stroke="url(#focalGaugeGrad)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              style={{ strokeDashoffset: gaugeOffset }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span className="text-[17px] font-extrabold font-syne text-white leading-none">{gaugeText}</motion.span>
            <span className="text-[7px] uppercase tracking-wider text-[#94A6C8] mt-0.5">Match</span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-sm font-bold font-syne text-white leading-snug">94% Job Match</div>
          <div className="text-[10px] text-[#94A6C8] leading-relaxed mt-1">
            Audited against a Sr. Frontend role — keywords, format & impact.
          </div>
          <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 text-[10px] font-semibold text-[#C4B5FD]">
            <TrendingUp size={10} /> 87 coverage signals
          </div>
        </div>
      </div>
    </div>
  );
};

const InterviewerCard: React.FC = () => {
  const reduced = useReducedMotion() === true;
  const bars = [0.9, 0.5, 0.75, 1, 0.6, 0.85, 0.45, 0.95, 0.65, 0.8];

  return (
    <div className="space-glass rounded-2xl p-4">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#4F8EF7] flex items-center justify-center">
            <Bot size={14} className="text-white" />
          </div>
          <div>
            <div className="text-xs font-bold text-white leading-tight">AI Interviewer</div>
            <div className="text-[9px] text-[#10B981] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" /> Live Session
            </div>
          </div>
        </div>
        <span className="text-[10px] text-[#94A6C8] font-mono">00:42</span>
      </div>
      <div className="flex items-end justify-center gap-[4px] h-8">
        {bars.map((h, i) => (
          <motion.span
            key={i}
            className="w-[4px] rounded-full"
            style={{ background: i % 2 === 0 ? '#8B5CF6' : '#10B981' }}
            animate={{ height: ['30%', `${h * 100}%`, '30%'] }}
            transition={{
              duration: 1.1 + i * 0.06,
              repeat: reduced ? 0 : Infinity,
              ease: 'easeInOut',
              delay: i * 0.08,
            }}
          />
        ))}
      </div>
      <p className="text-[10px] text-[#B6C2D9] italic mt-2">
        "Tell me about a time you optimized a slow feature…"
      </p>
    </div>
  );
};

export const HeroFocal: React.FC = () => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 48, damping: 18 });
  const sy = useSpring(my, { stiffness: 48, damping: 18 });
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mx.set(x);
      my.set(y);
      mouseRef.current = { x, y };
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [mx, my]);

  return (
    <div
      className="relative w-full max-w-[580px] h-[580px] mx-auto"
      style={{ perspective: 1300 }}
    >
      {/* Orbital glow bedding */}
      <div
        aria-hidden
        className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 52% 46%, rgba(99,102,241,0.08), rgba(139,92,246,0.04) 45%, transparent 72%)' }}
      />

      {/* Layer 10: 3D neural globe + orbital rings (front-and-center) */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <Suspense
          fallback={
            <div
              aria-hidden
              className="absolute inset-0"
              style={{ background: 'radial-gradient(ellipse at 52% 46%, rgba(99,102,241,0.1), rgba(139,92,246,0.05) 45%, transparent 72%)' }}
            />
          }
        >
          <OrbitalScene mouseRef={mouseRef as MouseRef} />
        </Suspense>
      </div>

      {/* Layer 20: foreground UI cards, framing the globe with zero overlap */}
      <FloatingCard x={sx} y={sy} className="absolute top-[-10px] -left-[120px] z-20 w-[220px]">
        <JobMatchCard />
      </FloatingCard>
      <FloatingCard x={sx} y={sy} className="absolute bottom-[-10px] -right-[100px] z-20 w-[230px]">
        <InterviewerCard />
      </FloatingCard>
    </div>
  );
};