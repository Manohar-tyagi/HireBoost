import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { FileText, Sparkles, ScanLine } from 'lucide-react';

interface ResumeDocumentStageProps {
  fileName: string;
  scanning: boolean;
  highlighted: boolean;
  children: React.ReactNode;
}

export const ResumeDocumentStage: React.FC<ResumeDocumentStageProps> = ({
  fileName,
  scanning,
  highlighted,
  children,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  const mvX = useMotionValue(0);
  const mvY = useMotionValue(0);
  const sx = useSpring(mvX, { stiffness: 60, damping: 22 });
  const sy = useSpring(mvY, { stiffness: 60, damping: 22 });
  const rotY = useTransform(sx, [-1, 1], [-7, 7]);
  const rotX = useTransform(sy, [-1, 1], [6, -6]);
  const glowX = useTransform(sx, [-1, 1], ['40%', '60%']);

  const onPointerMove = (e: React.PointerEvent) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mvX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    mvY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  const onPointerLeave = () => {
    mvX.set(0);
    mvY.set(0);
  };

  const stageGlow = useTransform(
    glowX,
    v => `radial-gradient(420px circle at ${v} 45%, rgba(139,92,246,0.14), rgba(16,185,129,0.06) 45%, transparent 70%)`
  );

  return (
    <div
      ref={wrapRef}
      className="relative w-full"
      style={{ perspective: 1400 }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {/* Ambient stage glow that follows cursor */}
      <motion.div
        aria-hidden
        className="absolute -inset-6 pointer-events-none rounded-[32px]"
        style={{ background: stageGlow }}
      />

      {/* Reflected under-glow */}
      <div
        aria-hidden
        className="absolute -bottom-10 left-1/2 -translate-x-1/2 h-16 w-3/4 rounded-[100%] blur-2xl pointer-events-none"
        style={{ background: 'linear-gradient(90deg, rgba(139,92,246,0.35), rgba(16,185,129,0.28))' }}
      />

      <motion.div
        style={{ rotateX: rotX, rotateY: rotY }}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-[0_30px_80px_rgba(0,0,0,0.55),0_0_50px_rgba(139,92,246,0.12)]">
          {/* Stage title bar */}
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-gradient-to-r from-[#0F1524] to-[#101A30] border-b border-white/10">
            <span className="w-2 h-2 rounded-full bg-[#10B981]/70" />
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]/70" />
            <span className="w-2 h-2 rounded-full bg-[#EF4444]/70" />
            <span className="ml-2 flex items-center gap-1.5 text-[10px] font-semibold text-[#94A6C8] min-w-0">
              <FileText size={11} className="text-[#8B5CF6] flex-shrink-0" />
              <span className="truncate">{fileName}</span>
            </span>
            <span className="ml-auto flex-shrink-0 flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#8B5CF6]/40 text-[#C4B5FD]">
              {scanning ? (
                <>
                  <ScanLine size={10} className="rec-dot" /> Scanning
                </>
              ) : highlighted ? (
                <>
                  <Sparkles size={10} className="text-[#10B981]" /> Highlighted
                </>
              ) : (
                'Stage'
              )}
            </span>
          </div>

          {/* Paper sheet */}
          <div className="relative max-h-[60vh] md:max-h-[62vh] overflow-y-auto overflow-x-hidden bg-[#F1F4FA]">
            {scanning && (
              <div className="laser-beam" aria-hidden />
            )}
            <div className="relative">
              {children}
              {/* subtle page grain */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.5), transparent 55%)' }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* HUD captions under the sheet */}
      <div className="mt-5 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#5B6B8A]">
        <span>{scanning ? 'AI core performing optical scan…' : 'Move cursor to tilt the document'}</span>
        {highlighted && <span className="w-1 h-1 rounded-full bg-[#10B981]" />}
      </div>
    </div>
  );
};