import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StickyNote, X } from 'lucide-react';

interface NotesDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const NotesDrawer: React.FC<NotesDrawerProps> = ({ open, onClose, title, children }) => (
  <AnimatePresence>
    {open && (
      <>
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          className="fixed right-0 top-0 bottom-0 z-[90] w-[87vw] max-w-[400px] space-glass-deep border-l border-white/10"
          role="dialog"
          aria-label={title}
        >
          <div className="h-full flex flex-col">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-white/10 bg-white/[0.02]">
              <StickyNote size={16} className="text-[#8B5CF6]" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#C4B5FD]">{title}</span>
              <button
                onClick={onClose}
                className="ml-auto p-1.5 rounded-lg hover:bg-white/10 text-[#94A6C8] hover:text-white transition-colors cursor-pointer"
                aria-label="Close notes"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">{children}</div>
            <div className="px-5 py-3 border-t border-white/10 text-[9px] uppercase tracking-[0.2em] text-[#5B6B8A] text-center">
              Eyes on camera — notes stay out of frame
            </div>
          </div>
        </motion.div>

        {/* subtle gradient edge on the left of drawer for depth */}
        <motion.div
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-y-0 right-[400px] w-16 pointer-events-none"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.08))' }}
        />
      </>
    )}
  </AnimatePresence>
);