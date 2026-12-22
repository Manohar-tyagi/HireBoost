import React from 'react';
import { motion } from 'framer-motion';
import { Radio, Volume2, VolumeX } from 'lucide-react';
import type { InterviewerState } from './AIInterviewer3D';

interface InterviewHUDProps {
  recording: boolean;
  time: string;
  state: InterviewerState;
  mute: boolean;
  audioLevels: number[];
}

const STATE_LABEL: Record<InterviewerState, { text: string; color: string }> = {
  idle: { text: 'Standby', color: '#94A6C8' },
  speaking: { text: 'AI Speaking', color: '#8B5CF6' },
  listening: { text: 'Listening', color: '#10B981' },
  warning: { text: 'Pace Alert — Slow Down', color: '#F59E0B' },
};

export const InterviewHUD: React.FC<InterviewHUDProps> = ({ recording, time, state, mute, audioLevels }) => {
  const st = STATE_LABEL[state];
  return (
    <>
      {/* Frame corners */}
      <span className="hud-corner hud-corner-tl" />
      <span className="hud-corner hud-corner-tr" />
      <span className="hud-corner hud-corner-bl" />
      <span className="hud-corner hud-corner-br" />

      {/* Status · top-left */}
      <div className="absolute top-[20px] left-5 flex items-center gap-2.5">
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#060910]/60 backdrop-blur-sm border border-[#8B5CF6]/30">
          <span className={`w-2 h-2 rounded-full ${recording ? 'bg-[#EF4444] rec-dot' : 'bg-[#94A6C8]'}`} />
          <Radio size={11} className="text-[#C4B5FD]" />
          <span className="text-[10px] font-bold font-mono text-white">{recording ? 'REC' : 'CAM'}</span>
        </span>
        <span className="text-[11px] font-mono text-white/90 px-2 py-1 rounded-md bg-[#060910]/60 border border-white/10 tabular-nums">{time}</span>
      </div>

      {/* Eye-tracking target near the lens */}
      <motion.div
        key={state}
        className={`absolute top-16 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full eye-target ${state === 'listening' ? 'eye-target-locked' : ''}`}
        animate={{ scale: state === 'warning' ? [1, 1.12, 1] : 1 }}
        transition={state === 'warning' ? { duration: 0.5, repeat: Infinity } : undefined}
      >
        <span className="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full bg-[#8B5CF6]/80" />
      </motion.div>

      {/* Interviewer state chip · top-center under eye target */}
      <div className="absolute top-[118px] left-1/2 -translate-x-1/2">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#060910]/70 backdrop-blur-sm border text-[10px] font-bold uppercase tracking-wider"
          style={{ color: st.color, borderColor: st.color + '66' }}
        >
          {state === 'speaking' && <Volume2 size={11} />}
          {state === 'listening' && <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />}
          {state === 'warning' && <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />}
          {st.text}
        </span>
      </div>

      {/* Audio waveform · bottom center */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-end justify-center gap-[3px] h-9 px-4 py-2 rounded-xl bg-[#060910]/60 backdrop-blur-sm border border-white/10">
        {mute ? (
          <span className="flex items-center gap-2 text-[10px] text-[#94A6C8]">
            <VolumeX size={12} /> Mic muted
          </span>
        ) : (
          audioLevels.map((v, i) => (
            <motion.span
              key={i}
              className="w-[4px] rounded-full"
              style={{ background: state === 'warning' ? '#F59E0B' : i % 2 === 0 ? '#8B5CF6' : '#10B981' }}
              animate={{ height: ['30%', `${Math.max(16, v * 100)}%`, '30%'] }}
              transition={{ duration: 0.55 + (i % 4) * 0.09, repeat: Infinity, ease: 'easeInOut', delay: i * 0.04 }}
            />
          ))
        )}
      </div>

      {/* Corner label bottom-right */}
      <div className="absolute bottom-5 right-5 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
        HUD · AI SESSION
      </div>
    </>
  );
};