import React, { useMemo } from 'react';
import {
  buildParagraphs,
  type HighlightTerm,
  type WeakPhraseInfo,
} from './documentTerms';

interface HighlightedResumeProps {
  text: string;
  terms: HighlightTerm[];
  weakInfos?: WeakPhraseInfo[];
  onPolish?: (info: WeakPhraseInfo | null, segmentText: string, e: React.MouseEvent) => void;
  showHighlights?: boolean;
}

const kindClass: Record<string, string> = {
  emerald: 'neon-emerald',
  amber: 'neon-amber',
  violet: 'neon-violet',
};

const SECTION_HEADINGS = new Set([
  'experience', 'professional experience', 'work experience', 'education', 'skills',
  'technical skills', 'summary', 'profile', 'projects', 'certifications', 'interests',
  'employment history', 'leadership', 'achievements', 'accomplishments',
]);

const headingName = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, '').trim();

export const HighlightedResume: React.FC<HighlightedResumeProps> = ({
  text,
  terms,
  weakInfos = [],
  onPolish,
  showHighlights = true,
}) => {
  const paragraphs = useMemo(() => buildParagraphs(text, terms), [text, terms]);

  if (!text.trim()) return null;

  const clsFor = (type: 'emerald' | 'amber' | 'violet') => (showHighlights ? kindClass[type] : '');

  return (
    <div className="paper-face px-5 py-6 md:px-8 md:py-8 text-[#1E2433] leading-relaxed">
      {paragraphs.slice(0, 60).map((p, pi) => {
        if (p.header) {
          const isRealHeading = SECTION_HEADINGS.has(headingName(p.text));
          return (
            <div
              key={pi}
              className={`${isRealHeading ? 'mt-5 mb-1 flex items-center gap-3 border-b border-[#1E2433]/20 pb-1' : 'mt-6 mb-2'}`}
            >
              <span className={`${isRealHeading ? '' : 'text-[10px]'} font-syne font-bold uppercase tracking-[0.22em] text-[#07101F]`}>
                {p.text}
              </span>
            </div>
          );
        }

        const bullet = /^[-•*▪]|\d+[.)]/.test(p.text.trim());

        return (
          <p key={pi} className={`${bullet ? 'flex gap-2' : ''} ${pi > 0 ? 'mt-2' : ''}`}>
            {bullet && <span className="flex-shrink-0 text-[#1E2433]/50">•</span>}
            <span className="min-w-0">
              {p.segments.map((seg, si) => {
                const delay = Math.min((pi * 22 + si * 16), 900);
                const animDelay = `${delay}ms`;
                if (!seg.type) return <span key={si}>{seg.text}</span>;
                if (seg.type === 'violet') {
                  const info = weakInfos.find(
                    w => w.phrase.trim().toLowerCase() === (seg.phrase ?? '').trim().toLowerCase()
                  );
                  if (!onPolish) return <span key={si} className={clsFor('violet')} style={{ animationDelay: animDelay }}>{seg.text}</span>;
                  return (
                    <span
                      key={si}
                      className={clsFor('violet')}
                      style={{ animationDelay: animDelay }}
                      title={info ? 'Click to Magic Polish this weak phrase' : undefined}
                      onClick={e => {
                        e.stopPropagation();
                        onPolish(info ?? null, seg.phrase ?? seg.text, e);
                      }}
                    >
                      {seg.text}
                    </span>
                  );
                }
                return (
                  <span key={si} className={`${clsFor(seg.type) as string} neon-enter`} style={{ animationDelay: animDelay }}>
                    {seg.text}
                  </span>
                );
              })}
            </span>
          </p>
        );
      })}
    </div>
  );
};